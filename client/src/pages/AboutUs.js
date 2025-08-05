import React, { useEffect } from "react";
import { Poster } from "../components/mainComponent/Poster/Poster";
import photoImg from "../assets/img/poster/aboutUs.jpg";
import arrow from "../assets/img/poster/arrowBlue.png";
import { AboutUsComponent } from "../components/mainComponent/AboutUsComponent/AboutUsComponent";
import { MainContextFormProvider } from "../context/MainContext";
import { companyName } from "../externalResources_client/mainInfo";

export const AboutUs = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <MainContextFormProvider>
      <Poster
        name={`About ${companyName}`}
        srcMain={photoImg}
        altMain="aboutUs"
        srcImg={arrow}
        altImg="arrow"
      />
      <AboutUsComponent />
    </MainContextFormProvider>
  );
};
