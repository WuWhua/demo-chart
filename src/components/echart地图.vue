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
onMounted(() => {
  const chart = echarts.init(chartRef.value);

  // 模拟数据：各省份专卖店数量
  const provinceData = [
    { name: "北京", value: 139 },
    { name: "上海", value: 150 },
    { name: "广东", value: 210 },
  ];

  const option = {
    backgroundColor: "#ffffff",
    geo: [
      // 第一层：底部阴影层（整个中国轮廓）
      {
        map: "china",
        zlevel: 1,
        layoutCenter: ["50%", "51%"], // 向下偏移
        layoutSize: "100%",
        itemStyle: {
          areaColor: "#000a1a", // 深色阴影
          borderColor: "transparent", // 隐藏省界
          shadowColor: "rgba(0, 100, 200, 0.8)",
          shadowBlur: 50,
          shadowOffsetY: 10, // 向下投影
          shadowOffsetX: -5,
        },
        emphasis: {
          disabled: true, // 禁用高亮
        },
      },

      // 第二层：中间过渡层
      {
        map: "china",
        zlevel: 2,
        layoutCenter: ["50%", "50.3%"],
        layoutSize: "100%",
        itemStyle: {
          areaColor: {
            type: "pattern",
            image: domImg, //配置图片
            repeat: "repeat",
          },
        },
        emphasis: {
          disabled: true,
        },
      },

      // 第三层：顶层主地图
      {
        map: "china",
        zlevel: 3,
        layoutCenter: ["50%", "50%"],
        layoutSize: "100%",
        itemStyle: {
          areaColor: {
            type: "pattern",
            image: domImg, //配置图片
            repeat: "repeat",
          },
        },
        emphasis: {
          itemStyle: {
            areaColor: "#0055aa",
          },
        },
      },

      // 第四层：外轮廓发光层
      {
        map: "china",
        zlevel: 4,
        layoutCenter: ["50%", "49.8%"], // 略向上
        layoutSize: "100%",
        itemStyle: {
          areaColor: "transparent", // 透明
          borderColor: "#00d4ff", // 外轮廓亮色边框
          borderWidth: 2,
          shadowColor: "#00ffff",
          shadowBlur: 20,
        },
        emphasis: {
          disabled: true,
        },
      },
      // {
      //   map: "china",
      //   zlevel: 5,
      //   itemStyle: {
      //     areaColor: {
      //       type: "pattern",
      //       image: domImg, //配置图片
      //       repeat: "repeat",
      //     },
      //   },
      // },
    ],
    // geo: {
    //   map: "china",
    //   itemStyle: {
    //     areaColor: {
    //       type: "pattern",
    //       image: domImg, //配置图片
    //       repeat: "repeat",
    //     },
    //   },
    // },
    series: [
      {
        type: "map",
        zlevel: 5,
        map: "china",
        layoutCenter: ["50%", "50%"],
        layoutSize: "100%",
        itemStyle: {
          areaColor: "transparent",
        },
        emphasis: {
          itemStyle: {
            areaColor: "rgba(253, 194, 142,0.5)",
          },
          label: {
            show: true,
            color: "#fff",
          },
        },
      },
    ],
  };

  setTimeout(() => {
    chart.setOption(option);
  }, 100);

  // 响应式
  window.addEventListener("resize", () => chart.resize());

  //==================
  const chart2 = echarts.init(chartRef2.value);

  // 模拟数据：各省份专卖店数量

  const option2 = {
    backgroundColor: "#0f1a25",
    title: {
      text: "",
      textStyle: { color: "#fff", fontSize: 18 },
      left: "center",
      top: 10,
    },

    geo: [
      // 第一层：底部阴影层（整个中国轮廓）
      {
        map: "liaocheng",
        zlevel: 1,
        layoutCenter: ["50%", "51%"], // 向下偏移
        layoutSize: "100%",
        itemStyle: {
          areaColor: "#000a1a", // 深色阴影
          borderColor: "transparent", // 隐藏省界
          shadowColor: "rgba(0, 100, 200, 0.8)",
          shadowBlur: 50,
          shadowOffsetY: 10, // 向下投影
          shadowOffsetX: -5,
        },
        emphasis: {
          disabled: true, // 禁用高亮
        },
      },

      // 第二层：中间过渡层
      {
        map: "liaocheng",
        zlevel: 2,
        layoutCenter: ["50%", "50.3%"],
        layoutSize: "100%",
        itemStyle: {
          areaColor: "#002040",
          borderColor: "transparent", // 只保留外轮廓
          shadowColor: "#0088cc",
          shadowBlur: 30,
        },
        emphasis: {
          disabled: true,
        },
      },

      // 第三层：顶层主地图
      {
        map: "liaocheng",
        zlevel: 3,
        layoutCenter: ["50%", "50%"],
        layoutSize: "100%",
        itemStyle: {
          areaColor: "#001f3f",
          borderColor: "#113b66", // 省界细线
          borderWidth: 1,
        },
        emphasis: {
          itemStyle: {
            areaColor: "#0055aa",
          },
        },
      },

      // 第四层：外轮廓发光层
      {
        map: "liaocheng",
        zlevel: 4,
        layoutCenter: ["50%", "49.8%"], // 略向上
        layoutSize: "100%",
        itemStyle: {
          areaColor: "transparent", // 透明
          borderColor: "#00d4ff", // 外轮廓亮色边框
          borderWidth: 2,
          shadowColor: "#00ffff",
          shadowBlur: 20,
        },
        emphasis: {
          disabled: true,
        },
      },
    ],
    series: [
      {
        zlevel: 5,
        layoutCenter: ["50%", "50%"], // 向下偏移
        layoutSize: "100%",
        type: "map",
        map: "liaocheng",
        silent: false,
        itemStyle: {
          areaColor: "transparent",
          // areaColor: "#001f3f",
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
    ],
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
