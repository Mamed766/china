import React from "react";
import HeroPrimary from "../_components/HeroPrimary";
import TrustBar from "../_components/TrustBar";
import ServicesGrid from "../_components/ServicesGrid";
import ConsultationPlans from "../_components/ConsultationPlans";
import CalendlyEmbed from "../_components/CalendlyEmbed";
import FloatingChatButtons from "../_components/FloatingChatButtons";

const page = () => {
  return (
    <div>
      <HeroPrimary />
      <div className="mt-[4rem]">
        <TrustBar />
      </div>
      <ServicesGrid />
      <ConsultationPlans ctaHref="#konsultasiya-form" />
    </div>
  );
};

export default page;
