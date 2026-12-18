# 冬日来信 · 圣诞树夜

一个纯欣赏的圣诞夜网页：中央圣诞树、缓缓飘落的雪花、可切换的树灯，以及一段原创的 Web Audio 铃音旋律。

页面使用原生 HTML、CSS 和 JavaScript，不需要安装依赖。由于浏览器的自动播放限制，点击“播放旋律”后才会开始播放。

## 本地预览

在项目目录运行：

```sh
python3 -m http.server 4173
```

然后打开 <http://localhost:4173>。

## 发布

推送到 `main` 分支会触发 GitHub Actions，并将静态网页发布到 GitHub Pages。
