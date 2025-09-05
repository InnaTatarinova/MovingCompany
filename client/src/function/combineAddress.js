import { checkIfUnderfined } from "./checkIfValueUnderfined";

export function combineAddress(place) {
  let address =  place.NUMBER + " " + place.STREET + " "+  checkIfUnderfined(place.UNIT);
  return address;
}
