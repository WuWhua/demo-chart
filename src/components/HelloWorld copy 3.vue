<template>
  <div class="box">
    <div ref="chartRef" class="map-chart"></div>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import * as echarts from "echarts";
import chinaGeoJson from "@/assets/china.json";

import mapSvgUrl from "@/assets/cc.svg";

// 注册中国地图
echarts.registerMap("china", chinaGeoJson);

const chartRef = ref(null);

onMounted(async () => {
  const svg = await fetch(mapSvgUrl).then((r) => r.text());
  echarts.registerMap("china", { svg: svg });
  const chart = echarts.init(chartRef.value);

  const option = {
    title: {
      text: "",
      textStyle: { color: "#fff", fontSize: 18 },
      left: "center",
      top: 10,
    },

    geo: [
      {
        map: "china",
        zlevel: 1,
        layoutCenter: ["50%", "70%"],
        layoutSize: "100%",
        // itemStyle: {
        //   areaColor: {
        //     type: "pattern",
        //     image: domImg,
        //     repeat: "repeat",
        //   },
        //   borderColor: "rgba(0, 100, 200, 0.5)",
        //   borderWidth: 1,
        //   opacity: 1,
        // },
        emphasis: {
          disabled: true,
        },
      },
    ],

    series: [
      {
        type: "map",
        zlevel: 2,
        map: "china",
        data: [
          { name: "河南省", value: 100 },
          { name: "浙江省", value: 200 },
          { name: "山东省", value: 300 },
        ],
        layoutCenter: ["50%", "70%"],
        layoutSize: "100%",
        silent: false,
        itemStyle: {
          areaColor: "transparent",
          // borderColor: '#00ffff', // 外轮廓高光
          borderColor: "#2fb7d3", // 外轮廓高光
          borderWidth: 2.5,
          shadowColor: "rgba(0, 255, 255, 0.8)",
          shadowBlur: 30,
          shadowOffsetY: 0,
        },
        emphasis: {
          itemStyle: {
            areaColor: "rgba(168, 210, 255, 0.5)",
            borderColor: "#00ffff",
            borderWidth: 3,
            shadowColor: "#00ffff",
            shadowBlur: 40,
          },
          label: {
            show: true,
            color: "#fff",
            fontSize: 14,
            fontWeight: "bold",
            textShadowColor: "#000",
            textShadowBlur: 5,
          },
        },
      },
    ],
  };

  chart.setOption(option);

  // 响应式
  window.addEventListener("resize", () => chart.resize());
});
</script>

<style scoped lang="less">
.box {
  width: 100vw;
  height: 100vh;

  .map-chart {
    width: 800px;
    height: 800px;
    margin: 0 auto;
  }
}
</style>
