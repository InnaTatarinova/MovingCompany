import React, { useState } from "react";
import { Input } from "./Input/Input";
import { DropDownList } from "./DropDownList";
import "../FormForQuote/ElementsForQuote.scss";

//Component for Input which get information from server and call DropDownList

export const InputWithDropList = (props) => {
  const [value, setValue] = useState("");
  const [resultList, setResult] = useState([]);
  const [wasSelectedItem, setWasSelectedItem] = useState(false);
  const [showSpinner, setShowSpinner] = useState(false);

  const getList = async (e) => {
    setWasSelectedItem(false);
    if (e.target.value.length > 2) {

      let list = [];
      let bb = JSON.stringify({ keyword: e.target.value });
      setShowSpinner(true);
      try {
        await fetch(props.endpoint, {
          method: "POST",
          body: bb,
          headers: {
            "Content-Type": "application/json",
          },
        })
          .then((blob) => blob.json())
          .then((data) => {
            list.push(...data);
          })
          .catch((error) => {
            console.log(error);
          });
      } catch (e) {
        console.log("Server is not answering: " + e);
      }

      setResult(list);
      setShowSpinner(false);
    }
    setValue(e.target.value);
  };

  return (
    <div className={`formQuoteInput ${props.zPosition}`} onChange={getList}>
      <Input
        {...props.validat}
        className={props.className}
        setValue={setValue}
        value={value}
        showSpinner={showSpinner}
      />
      
      {!wasSelectedItem || value !== "" ? (
        resultList.length > 0 ? (
        
          <DropDownList
            list={resultList}
            value={value}
            setValue={setValue}
            type={props.type}
            setWasSelectedItem={setWasSelectedItem}
          />
        ) : null
      ) : null}
      
    </div>
  );
};
