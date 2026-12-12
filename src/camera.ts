import { Container, Point, type Application } from "pixi.js";

export class CameraFixedResolution {
    world: Container

    constructor(
        readonly app: Application,
        readonly worldWidth: number,
        readonly worldHeight: number) {
        this.world = new Container()
        this.app.stage.addChild(this.world)

        this.resize()
    }

    public resize() {
        const screenW = this.app.renderer.width
        const screenH = this.app.renderer.height

        const baseScale = Math.min(
            screenW / this.worldWidth,
            screenH / this.worldHeight
        )

        const scale = baseScale

        this.world.scale.set(scale)

        this.world.x = (screenW - this.worldWidth * scale) * 0.5
        this.world.y = (screenH - this.worldHeight * scale) * 0.5
    }


    public screenToWorld(point: Point) {
        return this.world.toLocal(point)
    }

    public worldToScreen(point: Point) {
        return this.world.toGlobal(point)
    }
}