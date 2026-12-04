package com.horsecoder.common.whuTalent.core.flow.Run.code;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * StructurePayload + SlotBindings -> SQL. Deterministic renderer.
 *
 * <p>Java port of {@code data_analysis/scholar/render_sql.py}. The formatting rules
 * (R1~R11) were reverse engineered from the gold SQLs in
 * {@code scholar_failure_cases.md}, so the output can be byte-identical to gold.
 *
 * <p>Two inputs, two different natures:
 * <ul>
 *   <li>{@code structure} - produced by the canvas orchestration (human this phase,
 *       LLM next phase). Contains positions and operators only, never values.</li>
 *   <li>{@code slots} - slot bindings. Not part of the orchestration.</li>
 * </ul>
 *
 * <p>Rules implemented:
 * <pre>
 * R1  SELECT [DISTINCT] item , item
 * R2  FROM table AS tablealiasN , ...
 * R3  FROM tables sorted by table name (ascending)
 * R4  WHERE atoms sorted by their full text (ASCII order)
 * R5  atoms joined by AND
 * R6  string literal rendered as  " value "   (space inside the quotes); numbers raw
 * R7  aggregate rendered as  FN( expr )  /  FN( DISTINCT expr )  (space inside parens)
 * R8  GROUP BY item , item
 * R9  ORDER BY expr DIR
 * R10 alias index per table, default 0
 * R11 statement ends with  " ;"
 * </pre>
 */
public final class ScholarSqlRenderer {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    private ScholarSqlRenderer() {
    }

    /**
     * Accepts the request envelope {@code {"structure": {...}, "slots": {...}}}.
     * For compatibility a bare StructurePayload (no envelope) is also accepted,
     * in which case slots are treated as empty.
     */
    public static String renderEnvelope(String input) throws Exception {
        if (input == null || input.trim().isEmpty()) {
            throw new IllegalArgumentException("empty structure payload");
        }
        JsonNode root = MAPPER.readTree(input);
        JsonNode structure = root;
        JsonNode slots = MAPPER.createObjectNode();
        if (root.has("structure")) {
            structure = root.get("structure");
            if (root.has("slots")) {
                slots = root.get("slots");
            }
        }
        return render(structure, slots);
    }

    public static String render(JsonNode structure, JsonNode slots) {
        JsonNode sql = structure.path("sql");
        if (sql.isMissingNode()) {
            throw new IllegalArgumentException("payload has no 'sql' node");
        }
        if (sql.path("subqueries").size() > 0) {
            throw new UnsupportedOperationException("subqueries are not implemented yet (C11/C12)");
        }

        // ---- alias table (R10) ----
        Map<String, Integer> alias = new LinkedHashMap<String, Integer>();
        for (JsonNode item : sql.path("from")) {
            if (item.isTextual()) {
                alias.put(item.asText(), Integer.valueOf(0));
            } else if (item.isObject()) {
                alias.put(item.path("table").asText(), Integer.valueOf(item.path("aliasIndex").asInt(0)));
            } else {
                throw new IllegalArgumentException("bad 'from' item: " + item);
            }
        }
        if (alias.isEmpty()) {
            throw new IllegalArgumentException("'from' must not be empty");
        }

        JsonNode select = sql.path("select");
        if (select.size() == 0) {
            throw new IllegalArgumentException("'select' must not be empty");
        }

        StringBuilder out = new StringBuilder(256);

        // ---- R1: SELECT [DISTINCT] ----
        out.append("SELECT ");
        if (sql.path("distinct").asBoolean(false)) {
            out.append("DISTINCT ");
        }
        for (int i = 0; i < select.size(); i++) {
            if (i > 0) {
                out.append(" , ");
            }
            out.append(selectExpr(select.get(i), alias));
        }

        // ---- R2 + R3: FROM tables sorted by name ----
        List<String> tables = new ArrayList<String>(alias.keySet());
        Collections.sort(tables);
        out.append(" FROM ");
        for (int i = 0; i < tables.size(); i++) {
            if (i > 0) {
                out.append(" , ");
            }
            String table = tables.get(i);
            out.append(table).append(" AS ").append(table)
                    .append("alias").append(alias.get(table).intValue());
        }

        // ---- R4 + R5: WHERE atoms sorted ----
        List<String> atoms = new ArrayList<String>();
        for (JsonNode atom : sql.path("where")) {
            atoms.add(whereAtom(atom, alias, slots));
        }
        if (!atoms.isEmpty()) {
            Collections.sort(atoms);
            out.append(" WHERE ");
            for (int i = 0; i < atoms.size(); i++) {
                if (i > 0) {
                    out.append(" AND ");
                }
                out.append(atoms.get(i));
            }
        }

        // ---- R8: GROUP BY ----
        JsonNode groupBy = sql.path("groupBy");
        if (groupBy.size() > 0) {
            out.append(" GROUP BY ");
            for (int i = 0; i < groupBy.size(); i++) {
                if (i > 0) {
                    out.append(" , ");
                }
                out.append(qualify(groupBy.get(i).asText(), alias));
            }
        }

        // ---- R9: ORDER BY ----
        JsonNode orderBy = sql.path("orderBy");
        if (orderBy.size() > 0) {
            out.append(" ORDER BY ");
            for (int i = 0; i < orderBy.size(); i++) {
                if (i > 0) {
                    out.append(" , ");
                }
                JsonNode item = orderBy.get(i);
                String expr = item.has("expr")
                        ? selectExpr(item.get("expr"), alias)
                        : qualify(item.path("field").asText(), alias);
                String dir = item.path("dir").asText("ASC").toUpperCase();
                if (!"ASC".equals(dir) && !"DESC".equals(dir)) {
                    throw new IllegalArgumentException("order direction must be ASC/DESC: " + dir);
                }
                out.append(expr).append(' ').append(dir);
            }
        }

        // ---- R11: trailing " ;" ----
        out.append(" ;");
        return out.toString();
    }

    // ------------------------------------------------------------------ helpers

    /** 'PAPER.TITLE' -> 'PAPERalias0.TITLE' */
    private static String qualify(String ref, Map<String, Integer> alias) {
        int dot = ref.indexOf('.');
        if (dot < 0) {
            throw new IllegalArgumentException("field reference must be TABLE.COLUMN: " + ref);
        }
        String table = ref.substring(0, dot);
        String column = ref.substring(dot + 1);
        Integer index = alias.get(table);
        if (index == null) {
            throw new IllegalArgumentException(
                    "table '" + table + "' is not in the from list " + alias.keySet());
        }
        return table + "alias" + index.intValue() + "." + column;
    }

    /** R1 / R7 */
    private static String selectExpr(JsonNode item, Map<String, Integer> alias) {
        if (item.has("expr")) {
            return selectExpr(item.get("expr"), alias);
        }
        if (item.has("func")) {
            String fn = item.get("func").asText().toUpperCase();
            if (!item.has("field")) {
                throw new IllegalArgumentException("aggregate without field: " + item);
            }
            String inner = qualify(item.get("field").asText(), alias);
            if (item.path("distinct").asBoolean(false)) {
                return fn + "( DISTINCT " + inner + " )";
            }
            return fn + "( " + inner + " )";
        }
        if (item.has("field")) {
            return qualify(item.get("field").asText(), alias);
        }
        throw new IllegalArgumentException("unsupported select item: " + item);
    }

    /** R6 - values must come from slots, never from the structure itself. */
    private static String literal(JsonNode value, JsonNode slots) {
        if (value.has("text")) {
            throw new IllegalArgumentException(
                    "structure must not contain literal values ('text'); "
                            + "use {\"kind\":..., \"slot\":\"...\"} and put the value in slots");
        }
        String kind = value.path("kind").asText();
        String slot = value.path("slot").asText("");
        if (slot.isEmpty()) {
            throw new IllegalArgumentException("value is missing a slot reference: " + value);
        }
        if (!slots.has(slot)) {
            throw new IllegalArgumentException("slot '" + slot + "' has no bound value");
        }
        String text = slots.get(slot).asText();
        if ("string".equals(kind)) {
            return "\" " + text + " \"";
        }
        if ("number".equals(kind)) {
            return text;
        }
        throw new IllegalArgumentException("unsupported value kind: " + kind);
    }

    /** R4 / R5 / R6 */
    private static String whereAtom(JsonNode item, Map<String, Integer> alias, JsonNode slots) {
        String type = item.path("type").asText();
        if ("join".equals(type)) {
            return qualify(item.path("left").asText(), alias)
                    + " = "
                    + qualify(item.path("right").asText(), alias);
        }
        if ("compare".equals(type)) {
            return qualify(item.path("field").asText(), alias)
                    + " " + item.path("op").asText()
                    + " " + literal(item.path("value"), slots);
        }
        throw new IllegalArgumentException("unsupported where item type: " + type);
    }
}
