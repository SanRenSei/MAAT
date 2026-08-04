
import BaseComponent from "./BaseComponent.ts";

export default class AnimatedSprite extends BaseComponent {
  parent: BaseComponent;
  baseSpriteName: string;
  numFrames: number;
  loopTime: number;
  startTime: number;

  constructor(parent:BaseComponent, baseSpriteName:string, numFrames:number, params?:any) {
    super();
    this.parent = parent;
    this.baseSpriteName = baseSpriteName;
    this.numFrames = numFrames;
    this.loopTime = params?.loopTime || 1000;
    this.startTime = new Date().getTime();
    this.withSize(parent.computeSize());
  }

  update() {
    let frameNum = Math.floor((new Date().getTime()-this.startTime)%this.loopTime/(this.loopTime/this.numFrames));
    this.parent.sprite = this.baseSpriteName + (frameNum+1);
  }

}