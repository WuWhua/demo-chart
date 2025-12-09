<template>
  <div class="box">
    <div class="chart-box">
      <div ref="chartRef" class="map-chart"></div>
      <div class="bgImg">
        <canvas ref="previewCanvas" class="preview-canvas"></canvas>
        <div class="chartAbs">
          <div ref="chartAbsRef" class="map-chart"></div>
        </div>
      </div>
    </div>
    <div class="img-box">
      <div
        @click="change(imgItem)"
        v-for="(imgItem, index) in imgBox"
        :key="index"
        class="img-item"
        :class="{ active: currentImg === imgItem.label }"
      >
        <img :src="imgItem.url" :alt="imgItem.label" class="img" />
        <div class="img-label">{{ imgItem.label }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, nextTick } from "vue";
import * as echarts from "echarts";
import chinaGeoJson from "@/assets/china.json";

import b1 from "@/assets/bb/b1.png";
import b2 from "@/assets/bb/b2.png";
import b3 from "@/assets/bb/b3.png";
import b4 from "@/assets/bb/b4.png";
import b5 from "@/assets/bb/b5.png";
import b6 from "@/assets/bb/b6.png";

const imgBox = ref([
  {
    url: b1,
    label: "b1",
  },
  {
    url: b2,
    label: "b2",
  },
  {
    url: b3,
    label: "b3",
  },
  {
    url: b4,
    label: "b4",
  },
  {
    url: b5,
    label: "b5",
  },
  {
    url: b6,
    label: "b6",
  },
]);
// 预览Canvas
const previewCanvas = ref(null);
// 当前选中的图片
const currentImg = ref("b1");
// 图表实例
let chart = null;
let chart2 = null;
// 注册中国地图
echarts.registerMap("china", chinaGeoJson);

const chartRef = ref(null);
const chartAbsRef = ref(null);

// 加载图片到canvas
const loadImage = (url, width, height) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous"; // 避免跨域问题
    img.onload = () => {
      // 创建 canvas 来调整图片大小
      const canvas = document.createElement("canvas");
      // 使用固定尺寸，避免图片过大或过小
      canvas.width = width || 600;
      canvas.height = height || 600;
      const ctx = canvas.getContext("2d");

      // 将图片绘制到 canvas 上
      ctx.drawImage(img, 0, 0, width || 600, height || 600);
      // 绘制到预览canvas
      if (previewCanvas.value) {
        const previewCtx = previewCanvas.value.getContext("2d");
        previewCanvas.value.width = width || 600;
        previewCanvas.value.height = height || 600;

        // 清除之前的绘制
        previewCtx.clearRect(0, 0, width || 600, height || 600);
        previewCtx.drawImage(img, 0, 0, width || 600, height || 600);
      }

      resolve(canvas);
    };
    img.onerror = reject;
    img.src = url;
  });
};

// 切换图片
async function change(imgItem) {
  if (!chart || currentImg.value === imgItem.label) return;

  currentImg.value = imgItem.label;

  const width = 600;
  const height = 600;

  try {
    // 加载新图片
    const domImg = await loadImage(imgItem.url, width, height);
    console.log(domImg, "tupian");

    // 获取当前配置
    const option = chart.getOption();

    // 更新纹理层的图片
    option.geo[2].itemStyle.areaColor = {
      type: "pattern",
      image: domImg,
      repeat: "repeat",
    };

    option.geo[3].itemStyle.areaColor = {
      type: "pattern",
      image: domImg,
      repeat: "repeat",
    };

    // 重新设置选项
    chart.setOption(option);
  } catch (error) {
    console.error("图片加载失败:", error);
  }
}

// 初始化地图
onMounted(async () => {
  await nextTick(); // 等待DOM渲染

  if (!chartRef.value) return;

  chart = echarts.init(chartRef.value);
  chart2 = echarts.init(chartAbsRef.value);

  // 加载初始图片
  const domImg = await loadImage(b1);

  const option = {
    title: {
      text: "中国地图",
      textStyle: { color: "#fff", fontSize: 18 },
      left: "center",
      top: 10,
    },
    geo: [
      // 第一层：最底部阴影
      {
        map: "china",
        zlevel: 1,
        layoutCenter: ["49%", "72%"],
        layoutSize: "100%",
        itemStyle: {
          areaColor: "rgba(0, 30, 60, 0.9)",
          borderColor: "transparent",
          shadowColor: "rgba(0, 50, 100, 0.9)",
          shadowBlur: 60,
          shadowOffsetY: 15,
          shadowOffsetX: -8,
        },
        emphasis: {
          disabled: true,
        },
      },
      // 第二层：中间阴影
      {
        map: "china",
        zlevel: 2,
        layoutCenter: ["49.5%", "71%"],
        layoutSize: "100%",
        itemStyle: {
          areaColor: "rgba(0, 60, 120, 1)",
          borderColor: "transparent",
          shadowColor: "rgba(0, 100, 180, 1)",
          shadowBlur: 40,
          shadowOffsetY: 10,
          shadowOffsetX: -5,
        },
        emphasis: {
          disabled: true,
        },
      },
      // 第三层：侧面纹理层
      {
        map: "china",
        zlevel: 3,
        layoutCenter: ["49.8%", "70.3%"],
        layoutSize: "100%",
        itemStyle: {
          areaColor: {
            type: "pattern",
            image: domImg,
            repeat: "repeat",
          },
          borderColor: "rgba(0, 100, 200, 0.5)",
          borderWidth: 1,
          opacity: 1,
        },
        emphasis: {
          disabled: true,
        },
      },
      // 第四层：顶部纹理层
      {
        map: "china",
        zlevel: 5,
        layoutCenter: ["50%", "70%"],
        layoutSize: "100%",
        itemStyle: {
          areaColor: {
            type: "pattern",
            image: domImg,
            repeat: "repeat",
          },
          borderColor: "transparent",
          opacity: 1,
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
        silent: false,
        itemStyle: {
          areaColor: "transparent",
          borderColor: "#2fb7d3",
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

  const option2 = {
    title: {
      text: "中国地图",
      textStyle: { color: "#fff", fontSize: 18 },
      left: "center",
      top: 10,
    },
    geo: [
      {
        map: "china",
        zlevel: 5,
        layoutCenter: ["50%", "70%"],
        layoutSize: "100%",
        itemStyle: {
          areaColor: "transparent",
          borderColor: "transparent",
          opacity: 1,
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
        silent: false,
        itemStyle: {
          areaColor: "transparent",
          borderColor: "#2fb7d3",
          borderWidth: 2.5,
          shadowColor: "rgba(0, 255, 255, 0.8)",
          shadowBlur: 30,
          shadowOffsetY: 0,
        },
      },
    ],
  };
  chart.setOption(option);
  chart2.setOption(option2);

  // 响应式
  window.addEventListener("resize", () => {
    if (chart) chart.resize();
  });
});
</script>

<style scoped lang="less">
.box {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #1a2a6c, #2a3b8c, #3a4cac);
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
  .chart-box {
    width: 100%;
    height: 70%;
    min-height: 500px;
    margin-bottom: 30px;
    border-radius: 8px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    // background: rgba(255, 255, 255, 0.05);
    background-image: url("@/assets/pageBG.jpg");
    background-size: 100% 100%;
    background-repeat: no-repeat;
    display: grid;
    grid-template-columns: auto auto;
  }
  .map-chart,
  .bgImg {
    width: 600px;
    height: 600px;
    margin: 0 auto;
    position: relative;
  }
  .preview-canvas {
    position: absolute;
    top: 0;
    left: 0;
    width: 600px;
    height: 600px;
    z-index: 0;
  }
  .img-box {
    display: flex;
    flex-wrap: wrap;
    gap: 15px;
    justify-content: center;
    align-items: center;
    padding: 20px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
    max-width: 90%;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .img-item {
    width: 100px;
    height: 100px;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;
    background: rgba(255, 255, 255, 0.1);
    border: 2px solid transparent;

    &:hover {
      transform: translateY(-5px);
      box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
      border-color: rgba(255, 255, 255, 0.3);
    }

    &.active {
      border-color: #00ffff;
      box-shadow: 0 0 20px rgba(0, 255, 255, 0.5);
      transform: translateY(-5px);
    }
  }

  .img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;

    .img-item:hover & {
      transform: scale(1.1);
    }
  }

  .img-label {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    background: rgba(0, 0, 0, 0.7);
    color: #fff;
    font-size: 12px;
    padding: 4px;
    text-align: center;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
}
</style>
