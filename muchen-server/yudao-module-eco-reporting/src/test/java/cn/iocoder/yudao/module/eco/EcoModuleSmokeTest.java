package cn.iocoder.yudao.module.eco;

import cn.iocoder.yudao.module.eco.enums.EcoTaskStatusEnum;
import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertEquals;

class EcoModuleSmokeTest {

    @Test
    void shouldExposeOnlySupportedTaskStatuses() {
        assertEquals(Arrays.asList("PENDING", "DRAFT", "SUBMITTED", "REVIEWING",
                        "RETURNED", "COMPLETED", "REVOKED"),
                Arrays.stream(EcoTaskStatusEnum.values())
                        .map(Enum::name)
                        .collect(Collectors.toList()));
    }
}
