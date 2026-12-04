package com.horsecoder.common.whuTalent.core.request;

import com.alibaba.fastjson.JSONArray;
import com.alibaba.fastjson.JSONObject;
import okhttp3.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

public class GPTRequestUtil implements RequestUtil {

    private static String url = "https://api.openai.com/v1/models";

    private static String model = "gpt-4o";

    private static String key = "";

    private static String userAgent = "";

    private static JSONArray prompts = null;

    public static void init(JSONObject object) {
        url = object.getString("url") == null ? "https://api.openai.com/v1/models" : object.getString("url");
        model = object.getString("model") == null ? "gpt-4o" : object.getString("model");
        key = object.getString("key") == null ? "" : object.getString("key");
        userAgent = object.getString("userAgent") == null ? "" : object.getString("userAgent");
        prompts = object.getJSONArray("prompts") == null ? null : object.getJSONArray("prompts");
    }

    public static final OkHttpClient HTTP_CLIENT =
            new OkHttpClient().newBuilder().readTimeout(300, TimeUnit.SECONDS).build();

    @Override
    public String run(String question) throws Exception {
        GPTContext.init();

        Map<String, Object> map = new HashMap<>();

        List<Map<String, String>> messages = new ArrayList<>();
        if (prompts != null) {
            for (int i = 0; i < prompts.size(); i++) {
                Map<String, String> promptMap = new HashMap<>();
                promptMap.put("role", prompts.getJSONObject(i).getString("role"));
                promptMap.put("content", prompts.getJSONObject(i).getString("content"));
                messages.add(promptMap);
            }
        }

        Map<String, String> contentMap = new HashMap<>();
        contentMap.put("role", "user");
        contentMap.put("content", question);
        messages.add(contentMap);


        map.put("model", model);
        map.put("messages", messages);
//        map.put("enable_thinking", false);


        MediaType mediaType = MediaType.parse("application/json");
        RequestBody body = RequestBody.create(mediaType, JSONObject.toJSONString(map));
        Request request = new Request.Builder()
                .url(url)
                .method("POST", body)
                .addHeader("Accept", "application/json")
                .addHeader("Authorization", key)
                .addHeader("User-Agent", userAgent)
                .addHeader("Content-Type", "application/json")
                .build();

        Response response = HTTP_CLIENT.newCall(request).execute();
        String responseContent = response.body().string();

        return fileProc(JSONObject.parseObject(responseContent).getJSONArray("choices").getJSONObject(0).getJSONObject("message").get("content").toString());
    }

    private static String fileProc(String content) {
        String target1 = "```jsonl";
        String target2 = "```";
        String target3 = "```json";
        if (content.startsWith(target1)) {
            content = content.substring(target1.length());
        }
        if (content.startsWith(target3)) {
            content = content.substring(target3.length());
        }
        if (content.endsWith(target2)) {
            content = content.substring(0, content.length() - target2.length());
        }
        int endIndex = content.indexOf("```");
        if (endIndex > 0)
            content = content.substring(0, endIndex);
        return content;
    }

}
