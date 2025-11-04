'use client';

import { useState } from "react";

interface BannerProps {
  title?: string;
  subtitle?: string;
  buttonText?: string;
  onButtonClick?: () => void;
  showDismissButton?: boolean;
  theme?: 'indigo' | 'blue' | 'red' | 'green' | 'custom';
  customBgColor?: string;
  customTextColor?: string;
}

export default function Banner({ 
  title = "Ofertas imperdíveis!", 
  subtitle = "Até 50% OFF em produtos selecionados", 
  buttonText = "Comprar Agora",
  onButtonClick,
  showDismissButton = true,
  theme = "indigo",
  customBgColor,
  customTextColor
}: BannerProps) {
  const [isVisible, setIsVisible] = useState(true);
  
  // Função para determinar as cores baseado no tema
  const getThemeColors = () => {
    if (customBgColor && customTextColor) {
      return {
        bgColor: customBgColor,
        textColor: customTextColor,
        buttonBg: "white",
        buttonText: customBgColor,
        buttonHover: "gray-100"
      };
    }
    
    switch(theme) {
      case 'blue':
        return {
          bgColor: "bg-blue-600",
          textColor: "text-white",
          buttonBg: "bg-white",
          buttonText: "text-blue-600",
          buttonHover: "hover:bg-gray-100"
        };
      case 'red':
        return {
          bgColor: "bg-red-600",
          textColor: "text-white",
          buttonBg: "bg-white",
          buttonText: "text-red-600",
          buttonHover: "hover:bg-gray-100"
        };
      case 'green':
        return {
          bgColor: "bg-green-600",
          textColor: "text-white",
          buttonBg: "bg-white",
          buttonText: "text-green-600",
          buttonHover: "hover:bg-gray-100"
        };
      case 'custom':
        return {
          bgColor: "bg-indigo-600",
          textColor: "text-white",
          buttonBg: "bg-white",
          buttonText: "text-indigo-600",
          buttonHover: "hover:bg-gray-100"
        };
      default: // indigo
        return {
          bgColor: "bg-indigo-600",
          textColor: "text-white",
          buttonBg: "bg-white",
          buttonText: "text-indigo-600",
          buttonHover: "hover:bg-gray-100"
        };
    }
  };
  
  const colors = getThemeColors();
  
  const handleButtonClick = () => {
    if (onButtonClick) {
      onButtonClick();
    } else {
      // Comportamento padrão se nenhuma função for fornecida
      console.log("Botão do banner clicado!");
    }
  };
  
  const handleDismiss = () => {
    setIsVisible(false);
  };
  
  if (!isVisible) return null;
  
  return (
    <section className={`relative ${colors.bgColor} ${colors.textColor} py-16 px-6 text-center`}>

      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl font-bold mb-4">{title}</h2>
        <p className="text-lg mb-8">{subtitle}</p>
        <button 
          onClick={handleButtonClick}
          className={`${colors.buttonBg} ${colors.buttonText} px-8 py-3 rounded-xl font-semibold ${colors.buttonHover} transition duration-300 transform hover:scale-105`}
        >
          {buttonText}
        </button>
      </div>
    </section>
  );
}