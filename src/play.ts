import { Container, Graphics, Point, Rectangle } from "pixi.js"
import type { CameraFixedResolution } from "./camera"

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

        let g = new Graphics().rect(0, 0, 100, 100).fill({ color: 'hsl(338, 7%, 30%)' })
        this.container.addChild(g)
    }
}

class ShapeCellOnDrag {
    container!: Container

    async _init() {

        this.container = new Container()

        let g = new Graphics().rect(0, 0, 100, 100).fill({ color: 'hsl(138, 7%, 30%)' })
        this.container.addChild(g)
    }
}

export class ShapeOnDrag {
    container!: Container
    constructor(readonly grid: number[][]) { }

    async _init() {
        this.container = new Container()

        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (this.grid[i][j] === 1) {
                    let cell = new ShapeCellOnDrag()
                    await cell._init()
                    cell.container.x = i * 103
                    cell.container.y = j * 103

                    this.container.addChild(cell.container)
                }
            }
        }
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
                    cell.container.x = i * 103
                    cell.container.y = j * 103
                    w = Math.max(w, cell.container.x + cell.container.width)
                    h = Math.max(h, cell.container.y + cell.container.height)

                    this.container.addChild(cell.container)
                }
            }
        }

        let hb = new Hitbox(w, h, false)
        await hb._init()
        this.container.addChild(hb.container)
        this.hitbox = hb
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

    static getZ = () => new ShapeGrid([
        [1, 0, 0, 0],
        [1, 1, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 0, 0],
    ])
    static getI = () => new ShapeGrid([
        [1, 0, 0, 0],
        [1, 0, 0, 0],
        [1, 0, 0, 0],
        [1, 0, 0, 0],
    ])

    static getO = () => new ShapeGrid([
        [1, 1, 0, 0],
        [1, 1, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
    ])
    static getL = () => new ShapeGrid([
        [1, 0, 0, 0],
        [1, 0, 0, 0],
        [1, 1, 0, 0],
        [0, 0, 0, 0],
    ])
    static getE = () => new ShapeGrid([
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 0],
    ])
    static getC = () => new ShapeGrid([
        [1, 0, 0, 0],
        [1, 1, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
    ])

    constructor(readonly grid: number[][]) { }
}

export class Shelf {

    container!: Container
    shapes!: ShapeOnShelf[]

    async _init() {

        this.shapes = []

        this.container = new Container()

        let grid = [
            ShapeGrid.getL(),
            ShapeGrid.getE(),
            ShapeGrid.getC(),
        ]

        let y = 0
        for (let i = 0; i < grid.length; i++) {
            let g = grid[i]
            let aa = new ShapeOnShelf(g)
            await aa._init()
            aa.container.y = y
            y += aa.container.height + 30
            this.container.addChild(aa.container)

            aa.hitbox.container.eventMode = 'dynamic'

            aa.hitbox.container.on('pointertap', () => {
                console.log('here', i)
                aa.sway()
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

    async _init() {
        this.container = new Container()


        let bg = new Graphics().rect(0, 0, 1920, 1080).fill({ color: 'hsl(77, 44%, 78%)' })
        this.container.addChild(bg)

        bg.eventMode = 'static'

        bg.on('globalmousemove', (e) => {
            let { x, y } = this.camera.screenToWorld(new Point(e.global.x, e.global.y))
            this.cursor.container.x = x
            this.cursor.container.y = y
        })

        let bt = new BackgroundTiles()
        await bt._init()
        bt.container.x = 30
        bt.container.y = 30

        this.container.addChild(bt.container)


        let ct = new Cursor()
        await ct._init()

        this.container.addChild(ct.container)

        this.cursor = ct

        this.shelf = new Shelf()
        await this.shelf._init()

        this.shelf.container.x = 1400
        this.shelf.container.y = 30

        this.container.addChild(this.shelf.container)


        this.cursor.container.parent!.addChild(this.cursor.container)

    }

    _update(dt: number) {

        this.shelf._update(dt)
    }

    _resize() {

    }

    _on_pointer_up() {

    }
}

export class Cursor {
    container!: Container

    async _init() {
        this.container = new Container()

        let g = new Graphics().circle(0, 0, 25).fill({ color: 'hsl(339, 77%, 52%)' })
        this.container.addChild(g)
    }
}

export class BackgroundTiles {
    container!: Container

    async _init() {

        this.container = new Container()

        for (let i = 0; i < 12; i++)
            for (let j = 0; j < 10; j++) {

                let g2 = new Graphics().rect(i * 103, j * 103, 100, 100).fill({ color: 'hsl(78, 22%, 18%)' })
                this.container.addChild(g2)

                let g = new Graphics().rect(i * 103 + 4, j * 103 + 4, 90, 90).fill({ color: 'hsl(78, 14%, 64%)' })
                this.container.addChild(g)

            }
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

