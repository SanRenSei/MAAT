
import MathUtil from "../util/mathUtil";

import BaseComponent from "./BaseComponent";

export default class Shadow extends BaseComponent {
  declare parent: BaseComponent;
  height: number = 0;

  constructor(parent:BaseComponent) {
    super();
    this.parent = parent;
    this.withSprite('shadow');
    this.withPosition(this.parent.computeRelativePosition());
    this.withSize(this.parent.computeSize());
  }

  update() {
    this.withPosition({x:0, y:this.height+this.parent.computeSize().h/2});
    this.withSize(MathUtil.mult2v(this.parent.computeSize(), 0.5*this.height/100));
  }

}