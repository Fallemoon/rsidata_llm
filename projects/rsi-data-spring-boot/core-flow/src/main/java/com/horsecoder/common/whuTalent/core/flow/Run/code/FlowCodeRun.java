package com.horsecoder.common.whuTalent.core.flow.Run.code;

import cc.eamon.open.flow.core.FlowEngine;
import cc.eamon.open.flow.core.stereotype.Flow;
import cc.eamon.open.flow.spring.FlowComponent;

import java.lang.String;


/**
 * Run
 * @com.horsecoder.common.whuTalent.dataTesting.core/FLOW_RUN
 * <p>
 * Author: horsecoder
 * Email: eamon@horsecoder.com
 */
@FlowComponent
public class FlowCodeRun {

    /**
     * Run
     * FLOW_CODE_RUN
     *
     * <p>Input {@code structure} is the JSON envelope sent by rsi-data-platform:
     * <pre>{"structure": &lt;StructurePayload&gt;, "slots": {name: value}}</pre>
     * It is turned into a deterministic SQL string by {@link ScholarSqlRenderer},
     * so the output can be byte-identical to the gold SQL of the Scholar set.
     *
     * @param structure request envelope (structure + slots)
     * @result result rendered SQL, or an "[ERROR] ..." explanation
     */
    @Flow("FLOW_CODE_RUN")
    public void flowCodeRun(
            String structure
    ) {
        // init flow output
        String result;
        try {
            result = ScholarSqlRenderer.renderEnvelope(structure);
        } catch (Exception e) {
            result = "[ERROR] " + e.getClass().getSimpleName() + ": " + e.getMessage();
        }
        // finish flow
        FlowEngine.instance().register("result", result);

    }


}
