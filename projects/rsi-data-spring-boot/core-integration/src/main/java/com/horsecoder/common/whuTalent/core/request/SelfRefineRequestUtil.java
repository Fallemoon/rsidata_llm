package com.horsecoder.common.whuTalent.core.request;

public class SelfRefineRequestUtil implements RequestUtil {


    @Override
    public String run(String question) throws Exception {
        StringBuilder outputs = new StringBuilder();
        
        int iter = 3;


        String solution = null;
        String critique = null;
        for (int i = 0; i < iter; i++) {
            if (i == 0) solution = generateSolution(question);
            else solution = refineSolution(question, solution, critique);

            critique = critiqueSolution(question, solution);

            outputs.append(solution);
            outputs.append(critique);

            if (critique.contains("PASS")) break;
        }

        return outputs.toString();
    }

    public static String generateSolution(String question) throws Exception {
        String prompt = "You are solving a problem. Provide a tentative solution.\n" +
                "Do NOT assume you know the correct answer.\n" +
                "Explain your reasoning clearly.\n" +
                "\n" +
                "Problem:\n" +
                question;

        return GPTContext.gptRequest.run(prompt);
    }

    public static String critiqueSolution(String question, String solution) throws Exception {
        String prompt = "You are a critic agent.\n" +
                "You do NOT know the correct answer.\n" +
                "\n" +
                "Evaluate the solution ONLY based on:\n" +
                "1. Internal logical consistency\n" +
                "2. Whether assumptions are clearly stated\n" +
                "3. Whether any constraints are violated\n" +
                "4. Whether reasoning steps are missing or circular\n" +
                "5. Whether the explanation could be simplified\n" +
                "\n" +
                "Return your critique in this format:\n" +
                "- Issues: (list or 'None')\n" +
                "- Verdict: PASS or REFINE\n" +
                "- Suggestions: (concrete improvement steps)\n" +
                "\n" +
                "Problem:\n" + question +
                "\n" +
                "Solution:\n" + solution;

        return GPTContext.gptRequest.run(prompt);
    }

    public static String refineSolution(String question, String solution, String critique) throws Exception {

        String prompt = "You are refining a solution based on critique.\n" +
                "Do NOT introduce new assumptions unless necessary.\n" +
                "Preserve correct parts and improve weak parts.\n" +
                "\n" +
                "Problem:\n" + question +
                "\n" +
                "Previous Solution:\n" + solution +
                "\n" +
                "Critique:\n" + critique +
                "\n" +
                "Produce a refined solution.";

        return GPTContext.gptRequest.run(prompt);
    }


}
