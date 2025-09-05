import React, { useContext } from "react";
import "./DropDownList.scss";
import { MovingFormContext } from "../../../context/MovingFormContext";
import { combineAddress } from "../../../function/combineAddress";

export const DropDownList = (props) => {
  const { dispatch } = useContext(MovingFormContext);

  const chooseItemFromList = (event, place) => {
    dispatch({
      type: props.type,
      payload: place,
    });

    props.setWasSelectedItem(true);
    props.setValue("  ");
  };

  return (
    <ul className="dropDownList">
      {props.list
               .map((place, key) => {
          return (
            <li key={key} onClick={(event) => chooseItemFromList(event, place)}>
              {combineAddress(place)}
            </li>
          );
        })}
    </ul>
  );
};
