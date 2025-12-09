<template>
  <div class="box">
    <div ref="chartRef" class="map-chart"></div>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import * as echarts from "echarts";
import chinaGeoJson from "@/assets/china.json";

import mapBg from "@/assets/bb.png";
import mapSvgUrl from "@/assets/cc.svg";

// 注册中国地图
// echarts.registerMap("china", chinaGeoJson);

const chartRef = ref(null);

const loadImage = (url, width = 100, height = 100) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      //调整图片大小
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      ctx.drawImage(img, 0, 0, width, height);

      resolve(canvas);
    };
    img.onerror = reject;
    img.src = url;
  });
};

onMounted(async () => {
  const svg = await (await fetch(mapSvgUrl)).text();
  echarts.registerMap("china", { svg: svg });
  const chart = echarts.init(chartRef.value);
  // 获取容器的实际宽高
  const containerWidth = chart.getWidth();
  const containerHeight = chart.getHeight();

  // 确定最终用于加载图片的尺寸
  const imgWidth = Math.max(containerWidth, 1200);
  const imgHeight = Math.max(containerHeight, 800);

  const domImg = await loadImage(mapBg, imgWidth, imgHeight);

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
        zlevel: 3,
        layoutCenter: ["50%", "70%"],
        layoutSize: "100%",
        itemStyle: {
          areaColor: {
            type: "pattern",
            image: domImg,
            repeat: "repeat",
          },
          borderColor: "rgba(0, 100, 200, 0.5)",
          borderWidth: 1,
          opacity: 1, // 半透明，模拟侧面
        },
        emphasis: {
          disabled: true,
        },
      },
    ],

    series: [
      {
        type: "map",
        zlevel: 7,
        map: "china",
        layoutCenter: ["50%", "70%"],
        layoutSize: "100%",
        // data: provinceData,
        silent: false,
        itemStyle: {
          areaColor: "transparent",
          borderColor: "#2fb7d3", // 外轮廓高光
          borderWidth: 2.5,
          shadowColor: "rgba(0, 255, 255, 0.8)",
          shadowBlur: 30,
          shadowOffsetY: 0,
        },
        emphasis: {
          itemStyle: {
            areaColor: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(168, 210, 255, 0.5)" },
                { offset: 1, color: "rgba(100, 150, 255, 0.3)" },
              ],
            },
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
