import { Assets, Color, Container, Graphics, Point, Rectangle, Sprite } from "pixi.js"
import type { CameraFixedResolution } from "./camera"
import "pixi.js/math-extras"
import type { Box } from "./collision"
import { SpriteSheetShapes } from "./spritesheet"

class Blob {

    container!: Sprite

    velocity!: Point

    constructor(readonly box: Box, readonly blob: string) { }

    async _init() {
        this.container = new Sprite(Assets.get(this.blob))

        this.container.tint = new Color({ h: 210, s: 10, l: 55 })

        this.container.anchor = 0.5
        this.container.scale = 0.3 + Math.random() * 0.8

        this.container.x = this.box.x + this.box.w / 2
        this.container.y = this.box.y + this.box.h / 2

        this.velocity = new Point(20 - Math.random() * 40, 40 - Math.random() * 20)
    }

    _update(dt: number) {
        this.container.x += this.velocity.x * dt * 0.001
        this.container.y += this.velocity.y * dt * 0.001

        this.container.rotation += this.velocity.x * dt * 0.001 * 0.01

        if (this.container.x < this.box.x) {
            this.velocity.x = 1 * Math.abs(this.velocity.x)
        } else if (this.container.x > this.box.x + this.box.w) {
            this.velocity.x = -1 * Math.abs(this.velocity.x)
        }
        if (this.container.y < this.box.y) {
            this.velocity.y = 1 * Math.abs(this.velocity.y)
        } else if (this.container.y > this.box.y + this.box.h) {
            this.velocity.y = -1 * Math.abs(this.velocity.y)
        }


        if (Math.random() < 0.01) {
            this.velocity.x = 30 - Math.random() * 60
        }
        if (Math.random() < 0.01) {
            this.velocity.y = 40 - Math.random() * 80
        }

        if (Math.random() < 0.01) {
            this.velocity.x *= 0.8
        } else if (Math.random() < 0.01) {
            this.velocity.y *= 0.8
        }

    }
}


class BlobParty {

    container!: Container

    blobs!: Blob[]

    constructor(readonly box: Box, readonly blob: string, readonly camera: CameraFixedResolution) { }

    async _init() {

        this.blobs = []

        this.container = new Container()


        let gap = 0
        let mx = this.camera.worldToScreen(new Point(this.box.x - gap / 2, this.box.y - gap / 2))
        let mw = this.camera.worldToScreen(new Point(this.box.w + gap, this.box.h + gap))
        let mask = new Graphics()
            .moveTo(mx.x, mx.y)
            .lineTo(mx.x + mw.x + 50, mx.y)
            .lineTo(mx.x + mw.x, mx.y + mw.y)
            .lineTo(mx.x - 50, mx.y + mw.y)
            .closePath()
            .fill()
        this.container.mask = mask

        for (let i = 0; i < 30; i++) {
            let blob = new Blob(this.box, this.blob)
            await blob._init()

            this.container.addChild(blob.container)
            this.blobs.push(blob)
        }
    }

    _update(dt: number) {
        for (let blob of this.blobs) {
            blob._update(dt)
        }
    }
}

class Hitbox {

    container!: Container

    constructor(readonly w: number, readonly h: number, readonly hitboxDebug = false) { }

    async _init() {
        this.container = new Container()

        this.container.hitArea = new Rectangle(0, 0, this.w, this.h)

        if (this.hitboxDebug) {
            let debug = new Graphics().rect(0, 0, this.w, this.h).stroke({ color: 'red', alpha: 1 })
            debug.strokeStyle.width = 3
            this.container.addChild(debug)
        }
    }

}

class ShapeCellOnShelf {
    container!: Container

    async _init() {

        this.container = new Container()

        let g = new Graphics().rect(0, 0, 40, 40).fill({ color: 'hsl(338, 7%, 30%)' })
        this.container.addChild(g)

        this.container.pivot = new Point(20, 20)
    }
}

class ShapeCellOnDrag {
    container!: Container

    async _init() {

        this.container = new Container()

        let g = new Graphics().rect(0, 0, 40, 40).fill({ color: 'hsl(138, 7%, 30%)' })
        this.container.addChild(g)

        this.container.pivot = new Point(20, 20)
    }
}

export class ShapeOnDrag {

    container!: Container

    decay!: Point

    constructor(readonly shape: ShapeOnShelf) { }

    async _init() {
        this.container = new Container()

        let grid = this.shape.grid
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (grid.grid[i][j] === 1) {
                    let cell = new ShapeCellOnDrag()
                    await cell._init()
                    cell.container.x = i * 103
                    cell.container.y = j * 103

                    //this.container.addChild(cell.container)
                }
            }
        }


        let s = new Sprite(SpriteSheetShapes.Instance.shapes1.textures[this.shape.grid.texture_name])
        s.scale = 0.27
        this.container.addChild(s)
    }
}

export class ShapeOnShelf {
    container!: Container

    hitbox!: Hitbox

    constructor(readonly grid: ShapeGrid) { }

    async _init() {
        this.container = new Container()

        let w = 0
        let h = 0
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (this.grid.grid[i][j] === 1) {
                    let cell = new ShapeCellOnShelf()
                    await cell._init()
                    cell.container.x = i * 3
                    cell.container.y = j * 3
                    w = Math.max(w, cell.container.x + cell.container.width)
                    h = Math.max(h, cell.container.y + cell.container.height)

                    //this.container.addChild(cell.container)
                }
            }
        }

        let hb = new Hitbox(w, h, false)
        await hb._init()
        this.container.addChild(hb.container)
        this.hitbox = hb

        let s = new Sprite(SpriteSheetShapes.Instance.shapes1.textures[this.grid.texture_name])
        s.scale = 0.27
        this.container.addChild(s)
        s.eventMode = 'none'
    }


    sway_spring = new Spring(0)
    sway() {
        this.sway_spring.velocity += 300
    }

    _update(dt: number) {
        this.sway_spring.update(dt)

        this.container.rotation = this.sway_spring.position / 100
    }

}

class ShapeGrid {

    static getZ = () => new ShapeGrid('shape_0', [
        [1, 0, 0, 0],
        [1, 1, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 0, 0],
    ])
    static getI = () => new ShapeGrid('shape_3', [
        [1, 0, 0, 0],
        [1, 0, 0, 0],
        [1, 0, 0, 0],
        [1, 0, 0, 0],
    ])

    static getO = () => new ShapeGrid('shape_0', [
        [1, 1, 0, 0],
        [1, 1, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
    ])
    static getL = () => new ShapeGrid('shape_1', [
        [1, 0, 0, 0],
        [1, 0, 0, 0],
        [1, 1, 0, 0],
        [0, 0, 0, 0],
    ])
    static getE = () => new ShapeGrid('shape_2', [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 0],
    ])
    static getC = () => new ShapeGrid('shape_3', [
        [1, 0, 0, 0],
        [1, 1, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
    ])

    constructor(readonly texture_name: string, readonly grid: number[][]) { }
}

export class Shelf {

    container!: Container
    shapes!: ShapeOnShelf[]

    constructor(readonly on_begin_drag: (shape: ShapeOnShelf) => void) { }

    async _init() {

        this.shapes = []

        this.container = new Container()

        let shelf = [
            ShapeGrid.getL(),
            ShapeGrid.getE(),
            ShapeGrid.getC(),
        ]

        let y = 0
        for (let i = 0; i < shelf.length; i++) {
            let g = shelf[i]
            let aa = new ShapeOnShelf(g)
            await aa._init()
            aa.container.y = y
            y += aa.container.height + 5
            this.container.addChild(aa.container)

            aa.hitbox.container.eventMode = 'dynamic'

            aa.hitbox.container.on('pointerenter', () => {
                aa.sway()
            })

            aa.hitbox.container.on('pointerdown', () => {
                this.on_begin_drag(aa)
            })

            aa.container.pivot = new Point(aa.container.width / 2, aa.container.height / 2)
            aa.container.x += aa.container.width / 2
            aa.container.y += aa.container.height / 2

            this.shapes.push(aa)
        }
    }

    _update(dt: number) {
        for (let shape of this.shapes) shape._update(dt)

    }
}

export class Play {

    container!: Container

    camera!: CameraFixedResolution

    cursor!: Cursor

    shelf!: Shelf

    shape_on_drag?: ShapeOnDrag

    bg_tiles!: BackgroundTiles

    blob_party!: BlobParty
    blob_party2!: BlobParty

    async _init() {
        this.container = new Container()

        let bp = new BlobParty({ x: 16, y: 6, w: 200, h: 170 }, 'blob.png', this.camera)
        await bp._init()
        this.blob_party = bp

        let bp2 = new BlobParty({ x: 230, y: 6, w: 85, h: 170 }, 'blob_blue.png', this.camera)
        await bp2._init()
        this.blob_party2 = bp2



        this.container.addChild(bp.container)
        this.container.addChild(bp2.container)

        let bg2 = new Sprite(Assets.get('concept8.png'))
        this.container.addChild(bg2)

        bg2.tint = new Color({ h: 210, s: 10, l: 55 })

        bg2.eventMode = 'static'

        bg2.on('globalmousemove', (e) => {
            let { x, y } = this.camera.screenToWorld(new Point(e.global.x, e.global.y))
            this.cursor.container.x = x
            this.cursor.container.y = y

            if (this.shape_on_drag !== undefined) {
                this.shape_on_drag.container.x = x + this.shape_on_drag.decay.x
                this.shape_on_drag.container.y = y + this.shape_on_drag.decay.y
            }
        })


        let bt = new BackgroundTiles()
        await bt._init()
        bt.container.x = 30
        bt.container.y = 30
        this.bg_tiles = bt

        //this.container.addChild(bt.container)


        let ct = new Cursor()
        await ct._init()

        this.container.addChild(ct.container)

        ct.container.eventMode = 'none'

        this.cursor = ct


        const on_begin_drag = async (shape: ShapeOnShelf) => {
            if (this.shape_on_drag !== undefined) return

            shape.container.alpha = 0.3

            this.shape_on_drag = new ShapeOnDrag(shape)
            await this.shape_on_drag._init()

            let { x, y } = this.container.toLocal({ x: 0, y: 0 }, shape.container)

            this.shape_on_drag.container.x = x
            this.shape_on_drag.container.y = y

            this.shape_on_drag.decay = new Point(x - this.cursor.container.x, y - this.cursor.container.y)

            this.container.addChild(this.shape_on_drag.container)
        }


        this.shelf = new Shelf(on_begin_drag)
        await this.shelf._init()

        this.shelf.container.x = 250
        this.shelf.container.y = 20

        this.container.addChild(this.shelf.container)

        this.cursor.container.parent!.addChild(this.cursor.container)
    }

    _update(dt: number) {

        this.blob_party._update(dt)
        this.blob_party2._update(dt)

        this.shelf._update(dt)

        this.bg_tiles.begin_hover_checks()

        if (this.shape_on_drag) {
            let x = this.shape_on_drag.container.x
            let y = this.shape_on_drag.container.y
            for (let cell of this.shape_on_drag.container.children) {
                let lx = x + cell.x
                let ly = y + cell.y

                let ix = Math.floor((lx - 30) / 103)
                let iy = Math.floor((ly - 30) / 103)

                if (ix >= 12 || iy >= 10 || ix < 0 || iy < 0) continue

                let lix = ix * 103 + 30 + 50
                let liy = iy * 103 + 30 + 50

                let p1 = new Point(lx, ly)
                let p2 = new Point(lix, liy)

                if (p1.subtract(p2).magnitude() < 100) {
                    this.bg_tiles.hover_on(ix, iy)
                }
            }
        }

        this.bg_tiles.end_hover_checks()
    }

    _resize() {

    }

    _on_pointer_up() {

        if (this.shape_on_drag !== undefined) {
            this.shape_on_drag.shape.container.alpha = 1
            this.shape_on_drag.container.removeFromParent()
            this.shape_on_drag = undefined
        }
    }


    async _load() {
        await Assets.load(['concept8.png'])
        await Assets.load([
            'blob.png',
            'blob_blue.png',
        ])
    }
}

export class Cursor {
    container!: Container

    async _init() {
        this.container = new Container()

        let g = new Graphics().circle(0, 0, 7).fill({ color: 'hsl(339, 77%, 52%)' })
        this.container.addChild(g)
    }
}

export class BackgroundTiles {
    container!: Container

    tiles!: Graphics[][]

    async _init() {
        this.hover_ons = []
        this.tiles = []

        this.container = new Container()

        for (let i = 0; i < 12; i++) {
            this.tiles[i] = []
            for (let j = 0; j < 10; j++) {
                let g2 = new Graphics().rect(i * 103, j * 103, 100, 100).fill({ color: 'hsl(78, 22%, 18%)' })
                this.container.addChild(g2)

                let g = new Graphics().rect(i * 103 + 4, j * 103 + 4, 90, 90).fill({ color: 'hsl(78, 14%, 64%)' })
                this.container.addChild(g)

                this.tiles[i][j] = g
            }
        }
    }

    private actual_hover_on(i: number, j: number) {
        this.tiles[i][j].visible = false
    }

    private actual_hover_off(i: number, j: number) {
        this.tiles[i][j].visible = true
    }

    hover_ons!: Point[]
    hover_checks!: Point[]
    begin_hover_checks() {
        this.hover_checks = []
    }

    end_hover_checks() {
        this.hover_ons = this.hover_ons.filter(hover_on => {
            if (!this.hover_checks.find(_ => _.equals(hover_on))) {
                this.actual_hover_off(hover_on.x, hover_on.y)
                return false
            }
            return true
        })

        for (let hover_check of this.hover_checks) {
            if (!this.hover_ons.find(_ => _.equals(hover_check))) {
                this.hover_ons.push(hover_check)
            }
        }
    }

    hover_on(i: number, j: number) {
        this.actual_hover_on(i, j)
        this.hover_checks.push(new Point(i, j))
    }
}



export class Spring {
    position: number;
    velocity = 0;
    target: number;
    stiffness: number;
    damping: number;

    constructor(position: number, target = position, stiffness = 170, damping = 26) {
        this.position = position;
        this.target = target;
        this.stiffness = stiffness;
        this.damping = damping;
    }

    update(dt: number) {
        let dtSec = dt * 0.001
        const force = (this.target - this.position) * this.stiffness - this.velocity * this.damping;
        this.velocity += force * dtSec;
        this.position += this.velocity * dtSec;
    }
}

export function lerp(a: number, b: number, t: number) {
    return a + (b - a) * t
}

