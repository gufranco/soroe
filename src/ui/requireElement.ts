export const requireElement = <T extends Element>(
  parent: ParentNode,
  selector: string,
  type: new () => T
): T => {
  const element = parent.querySelector(selector);
  if (!(element instanceof type)) {
    throw new Error(`${selector} is missing or not a ${type.name}`);
  }
  return element;
};
