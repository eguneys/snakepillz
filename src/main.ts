import { Application, Container, TextureStyle } from 'pixi.js'
import './style.css'
import { CameraFixedResolution } from './camera'
import { Play } from './play'
import { SpriteSheetShapes } from './spritesheet'

async function app(el: HTMLElement) {

  let play = new Play()

  const app = new Application()


  await app.init({
    background: '#1099bb',
    resizeTo: el,
    resolution: window.devicePixelRatio,
    roundPixels: false,
    premultipliedAlpha: true,
    backgroundAlpha: 0,
    antialias: false

  })

  TextureStyle.defaultOptions.scaleMode = 'nearest'

  el.appendChild(app.canvas)

  let camera = new CameraFixedResolution(app, 320, 180)

  app.stage.addChild(camera.world)
  play.camera = camera


  app.stage.eventMode = 'static'
  app.stage.on('pointerup', () => {
    play._on_pointer_up()
  })

  app.stage.on('pointerupoutside', () => {
    play._on_pointer_up()
  })


  const on_resize = () => {
    camera.resize()
    play._resize()
  }

  let resize = new ResizeObserver(on_resize)
  resize.observe(el)


  const container = new Container()
  camera.world.addChild(container)

  await SpriteSheetShapes.Instance._load()
  await play._load()

  await play._init()

  container.addChild(play.container)

  app.ticker.add((ticker => {
    play._update(ticker.deltaMS)
  }))

  on_resize()


}

app(document.getElementById('app')!)