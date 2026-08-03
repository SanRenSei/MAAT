
import MathUtil from '../util/mathUtil.js';
import BaseComponent from './BaseComponent.js';

export default class FollowMouse extends BaseComponent {
  declare parent: BaseComponent;
  axis?: string;

  constructor(parent:BaseComponent, axis?:string) {
    super(parent);
    this.axis = axis;
    this.subscribeTo('pointermove', (e:any) => {
      let diff = MathUtil.diff2v({x:e.translatedX, y:e.translatedY}, this.parent.transformSnapshot);
      if (this.axis=='x') {
        diff.y = 0;
      }
      if (this.axis=='y') {
        diff.x = 0;
      }
      this.parent.position = MathUtil.add2v(this.parent.position, diff);
    });
  }

}