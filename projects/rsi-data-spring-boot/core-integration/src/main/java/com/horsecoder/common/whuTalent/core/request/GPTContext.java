package com.horsecoder.common.whuTalent.core.request;

import cc.eamon.easyfile.FileTools;
import com.alibaba.fastjson.JSONObject;
import org.springframework.core.io.ClassPathResource;

import java.io.File;
import java.io.IOException;

public class GPTContext {

    public static RequestUtil request = null;

    public static RequestUtil gptRequest = new GPTRequestUtil();

    private static boolean init = false;

    public static void init() {
        if (init) return;
        ClassPathResource classPathResource = new ClassPathResource("gpt-key/key.json");
        File file = null;
        try {
            file = classPathResource.getFile();
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
        String configJson = FileTools.loadFile(file);
        JSONObject gptObject = JSONObject.parseObject(configJson);
        GPTRequestUtil.init(gptObject);
        String model = gptObject.getString("model");
        String thought = gptObject.getString("thought") != null ? gptObject.getString("thought") : "IO";

        if ("SelfRefine".equals(thought)) {
            GPTContext.request = new SelfRefineRequestUtil();
        } else {
            GPTContext.request = GPTContext.gptRequest;
        }
        init = true;
    }

}
