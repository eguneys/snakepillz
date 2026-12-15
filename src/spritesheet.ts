import { Assets, Spritesheet } from "pixi.js"

export class SpriteSheetShapes {


    static Instance = new SpriteSheetShapes()

    shapes1!: Spritesheet

    async _load() {

        await Assets.load('shapes1.png')

        let shape_frames: any = {}

        for (let i = 0; i < 4; i++) {
            shape_frames[`shape_${i}`] = {
                frame: { x: 160 * i, y: 0, w: 160, h: 160 },
                sourceSize: { w: 160, h: 160 },
                spriteSourceSize: { x: 0, y: 0, w: 640, h: 160 }
            }
        }

        const shapes1 = new Spritesheet(Assets.get('shapes1.png'), {
            frames: {
                ...shape_frames

            },
            meta: {
                image: 'shapes1.png',
                format: 'RGBA8888',
                size: { w: 640, h: 160 },
                scale: 1
            }
        })

        await shapes1.parse()

        this.shapes1 = shapes1
    }


}