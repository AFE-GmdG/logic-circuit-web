import type BasePin from "./basePin";
import type PinType from "./pinType";

// Basis-Eigenschaften aller platzierbaren Bauteile analog zu Circuit.cs
type Circuit = {
  kind?: string;
  pinType?: PinType;
  circuitId: string;
  name: string;
  notation: string;
  note: string;
  category: string;
  isDisplay: boolean;
  symbolWidth: number;
  symbolHeight: number;
  pins: BasePin[];
};

export default Circuit;
