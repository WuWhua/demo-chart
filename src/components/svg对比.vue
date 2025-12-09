<template>
  <div class="box">
    <div ref="chartRef" class="map-chart"></div>
    <div ref="chartRef2" class="map-chart"></div>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import * as echarts from "echarts";
import chinaGeoJson from "@/assets/china.json";
import liaochengGeoJson from "@/assets/liaocheng.json";

import bb from "@/assets/bb.png";
import ddUrl from "@/assets/demo.svg";
import ooUrl from "@/assets/gis/outBg.svg";
// 注册中国地图
echarts.registerMap("china", chinaGeoJson);
echarts.registerMap("liaocheng", liaochengGeoJson);

const chartRef = ref(null);
const chartRef2 = ref(null);
const domImg = document.createElement("img");
domImg.style.height =
  domImg.height =
  domImg.width =
  domImg.style.width =
    "20px";
domImg.src = bb;
console.log("???", domImg);
document.body.append(domImg);
onMounted(async () => {
  const svg = await fetch(ddUrl).then((res) => res.text());
  const svg2 = await fetch(ooUrl).then((res) => res.text());
  echarts.registerMap("sicily", { svg: svg });
  echarts.registerMap("sicily2", { svg: svg2 });
  const option = {
    geo: [
      {
        map: "sicily",
        layoutCenter: ["50%", "50%"],
        layoutSize: "100%",
      },
    ],
    // -------------
    // Make buttons
    grid: {
      top: 10,
      left: "center",
      width: 80,
      height: 20,
    },
    xAxis: {},
    yAxis: {},
    series: {
      type: "scatter",

      data: [],
    },
    // Make buttons end
    // -----------------
  };
  const chart = echarts.init(chartRef.value);

  setTimeout(() => {
    chart.setOption(option);
  }, 100);

  // 响应式
  window.addEventListener("resize", () => chart.resize());

  //==================
  const chart2 = echarts.init(chartRef2.value);
  // 模拟数据：各省份专卖店数量
  const option2 = {
    geo: [
      {
        map: "sicily2",
        layoutCenter: ["50%", "50%"],
        layoutSize: "100%",
      },
    ],
    // -------------
    // Make buttons
    grid: {
      top: 10,
      left: "center",
      width: 80,
      height: 20,
    },
    xAxis: {},
    yAxis: {},
    series: {
      type: "scatter",
      data: [],
    },
    // Make buttons end
    // -----------------
  };

  chart2.setOption(option2);

  // 响应式
  window.addEventListener("resize", () => chart2.resize());
});
</script>

<style scoped>
.box {
  display: grid;
  grid-template-columns: 1fr 1fr;
}
.map-chart {
  width: 100%;
  height: 80vh;
  background: #000;
  color: rgb(253, 194, 142);
}
</style>
