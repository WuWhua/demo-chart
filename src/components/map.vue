<template>
  <div ref="chartRef" class="map-chart"></div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import * as echarts from "echarts";
import chinaGeoJson from "@/assets/china.json";

// 注册中国地图
echarts.registerMap("china", chinaGeoJson);

const chartRef = ref(null);

onMounted(() => {
  const chart = echarts.init(chartRef.value);

  // 模拟数据：各省份专卖店数量
  const provinceData = [
    { name: "北京", value: 139 },
    { name: "上海", value: 150 },
    { name: "广东", value: 210 },
    { name: "浙江", value: 180 },
    { name: "江苏", value: 170 },
    { name: "山东", value: 160 },
    { name: "河南", value: 120 },
    { name: "四川", value: 110 },
    { name: "湖北", value: 100 },
    { name: "湖南", value: 95 },
    { name: "福建", value: 90 },
    { name: "河北", value: 85 },
    { name: "安徽", value: 80 },
    { name: "江西", value: 75 }, // 南康所在省
    // 其他省份可补充
  ];

  // 航线起点（南康市经纬度）
  const nankangCoord = [114.75, 25.7]; // 南康大致经纬度

  // 航线目标城市（带经纬度）
  const cities = [
    { name: "北京", coord: [116.4, 39.9] },
    { name: "上海", coord: [121.5, 31.2] },
    { name: "广州", coord: [113.3, 23.1] },
    { name: "成都", coord: [104.1, 30.6] },
    { name: "西安", coord: [108.9, 34.3] },
  ];

  // 构造航线数据
  const linesData = cities.map((city) => ({
    fromName: "南康",
    toName: city.name,
    coords: [nankangCoord, city.coord],
  }));

  // 热力图数据（模拟门店分布）
  const heatmapData = [
    [116.4, 39.9, 80], // 北京
    [121.5, 31.2, 90], // 上海
    [113.3, 23.1, 95], // 广州
    [104.1, 30.6, 70], // 成都
    [108.9, 34.3, 60], // 西安
    [114.3, 30.5, 75], // 武汉
    [117.2, 39.1, 65], // 天津
    [114.75, 25.7, 100], // 南康（总部）
  ];

  const option = {
    backgroundColor: "#0f1a25",
    title: {
      text: "全国专卖店分布与物流航线",
      textStyle: { color: "#fff", fontSize: 18 },
      left: "center",
      top: 10,
    },
    tooltip: {
      trigger: "item",
      backgroundColor: "rgba(0,0,0,0.8)",
      borderColor: "#0ff",
      borderWidth: 1,
      textStyle: { color: "#fff" },
      formatter(params) {
        if (params.seriesType === "map") {
          return `
            <strong>${params.name}</strong><br/>
            专卖店数量：<span style="color:#0ff">${params.value || 0}</span>
          `;
        } else if (params.seriesType === "lines") {
          return `${params.data.fromName} → ${params.data.toName}`;
        } else if (params.seriesType === "heatmap") {
          return `
            门店热力值：<span style="color:#f80">${params.value[2]}</span>
          `;
        }
        return params.name;
      },
    },
    visualMap: {
      min: 0,
      max: 210,
      calculable: true,
      orient: "horizontal",
      left: "center",
      bottom: 20,
      text: ["高", "低"],
      inRange: {
        color: ["#003366", "#0088ff", "#00ffff"],
      },
      textStyle: { color: "#fff" },
    },
    geo: {
      map: "china",
      roam: true,
      zoom: 1.1,
      label: {
        show: false,
        color: "#fff",
      },
      itemStyle: {
        areaColor: "#001f3f",
        borderColor: "#113b66",
        borderWidth: 1,
      },
      emphasis: {
        itemStyle: {
          areaColor: "#0055aa",
        },
        label: {
          show: true,
          color: "#fff",
        },
      },
    },
    series: [
      // 地图底图 + 区域数据
      {
        type: "map",
        map: "china",
        data: provinceData,
        silent: false,
      },
      // 航线
      {
        type: "lines",
        coordinateSystem: "geo",
        zlevel: 2,
        effect: {
          show: true,
          period: 4,
          trailLength: 0.3,
          symbol: "arrow",
          symbolSize: 8,
        },
        lineStyle: {
          color: "#ffeb3b",
          width: 2,
          opacity: 0.8,
          curveness: 0.2,
        },
        data: linesData,
      },
      // 热力图（点密度）
      {
        type: "heatmap",
        coordinateSystem: "geo",
        data: heatmapData,
        blurSize: 10,
        pointSize: 15,
        itemStyle: {
          opacity: 0.7,
        },
      },
    ],
  };

  chart.setOption(option);

  // 响应式
  window.addEventListener("resize", () => chart.resize());
});
</script>

<style scoped>
.map-chart {
  width: 100%;
  height: 80vh;
  background: #000;
}
</style>
