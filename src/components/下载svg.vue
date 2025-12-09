<template>
  <div class="box">
    <div ref="chartRef" class="map-chart"></div>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import * as echarts from "echarts";
import chinaGeoJson from "@/assets/china.json";
import * as turf from "@turf/turf";

import mapBg from "@/assets/bb.png";

// 注册中国地图
echarts.registerMap("china", chinaGeoJson);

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
function geojsonToSvg(geojson, width = 1000, height = 800) {
  // 1. 计算 bounds
  const bounds = turf.bbox(geojson);
  const [minX, minY, maxX, maxY] = bounds;

  const scaleX = width / (maxX - minX);
  const scaleY = height / (maxY - minY);
  const scale = Math.min(scaleX, scaleY);

  function project([x, y]) {
    return [
      (x - minX) * scale,
      height - (y - minY) * scale, // SVG 坐标向下
    ];
  }

  function polygonToPath(coordinates) {
    return coordinates
      .map((ring) => {
        return (
          ring
            .map((p, i) => {
              const [x, y] = project(p);
              return (i === 0 ? "M" : "L") + x + "," + y;
            })
            .join(" ") + " Z"
        );
      })
      .join(" ");
  }

  // 2. 遍历省份
  const paths = geojson.features
    .map((f) => {
      const name = f.properties.name || f.properties.NAME || "unknown";
      const geom = f.geometry;

      let d = "";

      if (geom.type === "Polygon") {
        d = polygonToPath(geom.coordinates);
      }
      if (geom.type === "MultiPolygon") {
        d = geom.coordinates.map(polygonToPath).join(" ");
      }

      return `<path  data-name="${name}" id="${name}" d="${d}" />`;
    })
    .join("\n");

  // 3. 输出 SVG
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
${paths}
</svg>`;
}
function downloadSVG(svgString, filename = "china-map.svg") {
  // 创建Blob对象
  const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });

  // 创建下载链接
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;

  // 触发点击下载
  document.body.appendChild(link);
  link.click();

  // 清理
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}
onMounted(async () => {
  const svg = geojsonToSvg(chinaGeoJson);
  downloadSVG(svg, "china-map.svg");

  //报错
  const parser = new DOMParser();
  const svgDom = parser.parseFromString(svg, "image/svg+xml").documentElement;
  document.body.appendChild(svgDom);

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
      // 第一层：最底部阴影（深色，偏移最大）
      // {
      //   map: "china",
      //   zlevel: 1,
      //   layoutCenter: ["49%", "72%"], // 向右下偏移
      //   layoutSize: "100%",
      //   itemStyle: {
      //     areaColor: "rgba(0, 30, 60, 0.9)", // 深蓝色阴影
      //     borderColor: "transparent",
      //     shadowColor: "rgba(0, 50, 100, 0.9)",
      //     shadowBlur: 60,
      //     shadowOffsetY: 15,
      //     shadowOffsetX: -8,
      //   },
      //   emphasis: {
      //     disabled: true,
      //   },
      // },

      // 第二层：侧面纹理层（模拟厚度）
      // {
      //   map: "china",
      //   zlevel: 2,
      //   layoutCenter: ["49.5%", "71%"],
      //   layoutSize: "100%",
      //   itemStyle: {
      //     areaColor: "rgba(0, 60, 120, 1)",
      //     borderColor: "transparent",
      //     shadowColor: "rgba(0, 100, 180, 1)",
      //     shadowBlur: 40,
      //     shadowOffsetY: 10,
      //     shadowOffsetX: -5,
      //   },
      //   emphasis: {
      //     disabled: true,
      //   },
      // },

      // 第三层：顶层主地图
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
