export function checkIfUnderfined(value) {
    if (value === "") return "";
    else if (value !== undefined) return "Unit " + value;
    else return "";
  }
  