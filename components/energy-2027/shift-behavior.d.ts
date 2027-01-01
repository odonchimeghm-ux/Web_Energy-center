export type ShiftProduct={sku:string;title:string;price:number;originalPrice?:number};
export function initShiftPage(root:HTMLElement,assetBase?:string,options?:{onCheckout?:(product:ShiftProduct)=>void}):()=>void;
