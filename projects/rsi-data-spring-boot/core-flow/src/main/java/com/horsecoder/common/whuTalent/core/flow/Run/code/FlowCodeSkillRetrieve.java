package com.horsecoder.common.whuTalent.core.flow.Run.code;

import cc.eamon.open.flow.config.flow.FlowConfig;
import cc.eamon.open.flow.config.flow.node.FlowParamConfig;
import cc.eamon.open.flow.config.flow.node.FlowResultConfig;
import cc.eamon.open.flow.core.FlowEngine;
import cc.eamon.open.flow.core.stereotype.Flow;
import cc.eamon.open.flow.spring.FlowComponent;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@FlowComponent
public class FlowCodeSkillRetrieve {

    @Flow("FLOW_CODE_RETRIEVE")
    public void flowCodeRetrieve(
            String structure
    ) {
        // 初始化流程出参
        List<String> skills = new ArrayList<>();

        // 查询目前FlowEngine里有哪些流程
        // TODO flow-core（0.4.14 / 0.5.x / 0.6.x）的 FlowEngine 均未提供 getFlows()，
        //      此处暂以空表占位，流程可正常注册与加载；待 flow 库提供流程清单 API 后，
        //      改回 FlowEngine.instance().getFlows()
        Map<String, FlowConfig> flowConfigs = new java.util.HashMap<String, FlowConfig>();

        for (FlowConfig value : flowConfigs.values()) {
            // 排除掉一些Flow
            if (value.getId().equals("@com.horsecoder.common.whuTalent.flowTesting.core/FLOW_RUN")) continue;
            if (value.getId().equals("@com.horsecoder.common.whuTalent.flowTesting.core/FLOW_RETRIEVE")) continue;

            StringBuilder flowItem = new StringBuilder();
            flowItem.append(value.getId()).append(" 说明：").append(value.getDescription()).append(" ");
            flowItem.append("入参").append(value.getParams().size()).append("个：");
            for (FlowParamConfig param : value.getParams()) {
                flowItem.append(param.getType()).append(" ");
            }
            flowItem.append("出参").append(value.getParams().size()).append("个：");
            for (FlowResultConfig param : value.getResults()) {
                flowItem.append(param.getType()).append(" ");
            }
//            flowItem.append("\n");
            skills.add(flowItem.toString());
        }

        // 结束流程
        FlowEngine.instance().register("skills", skills);

    }

}
