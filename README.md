# 维港入夜 · Harbour Lights

[打开交互演示](https://harbour-lights-hk-3d.springyangel.chatgpt.site)

在浏览器中从维港海面、港岛街道和太平山看香港的日夜变化。使用 Three.js、WebGL 2 和 GLSL。场景所需的几何数据、文字与着色器都打包在一个 HTML 文件里。

## 本地运行

需要 Node.js 和 npm，浏览器需要支持 WebGL 2。

```sh
npm ci
npm test
npm run build
```

直接打开 `dist/index.html`，或用 Python 3 运行 `npm run preview` 后访问 [本地预览](http://127.0.0.1:8467/)。部署静态站点时请上传整个 `dist/`，其中包括供访客下载的 OSM 衍生数据。

## 浏览

拖动转向，用滚轮或双指缩放。选择维港全景、中环、西九龙、太平山、德辅道中、山顶别墅或凌霄阁，再点当前机位可复位。点楼宇查看资料，打开右上角的图层面板查看不同时段的实拍参考。相机按钮可以保存不带界面的画面。

## 源码

- `src/app.js` 和 `src/controls.js` 管理相机、时间、点选和交互。
- `src/mesh.js` 分块构建顶点缓冲，`src/world.js` 按区域生成地形、道路、楼体和建筑资料。`src/landmarks.js`、`src/station.js`、`src/residence.js` 和 `src/villas.js` 处理重点模型。`src/overthorpe.js` 生成山顶别墅的庭院和进场路。
- `src/street.js`、`src/traffic.js`、`src/people.js` 和 `src/vessels.js` 处理交通与行人。
- `src/shaders.js`、`src/optics.js`、`src/coating.glsl` 和 `src/finish.js` 处理材质、倒影、接触阴影、辉光与渲染缓存。

## 数据说明

建筑轮廓、道路和岸线来自 [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，衍生数据按 ODbL 1.0 提供。香港地政总署的[建筑物数据](https://data.gov.hk/en-data/dataset/hk-landsd-openmap-landsd-building)和[数字地形模型](https://data.gov.hk/en-data/dataset/hk-landsd-openmap-5m-grid-dtm)用于校准建筑与地形。坐标原点、匹配方法和来源见 [SOURCES.md](SOURCES.md)。

仓库包含生成演示所用的处理后数据。建筑细部、近景材质、日照和交通为可视化模拟。仅有层数的楼高为估计值，远景楼群经过简化。实拍照片仅作参考，未作为外墙贴图打包。
