"use client";

import { useEffect, useState } from "react";

export default function HeaderSpacer() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    // 确保初始状态为false
    setIsScrolled(false);
    
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      console.log('HeaderSpacer scroll position:', scrollTop);
      setIsScrolled(scrollTop > 80);
    };
    
    // 立即检查一次当前滚动位置
    handleScroll();

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // 当Header从absolute变为fixed定位时，提供相应的间距
  // Header使用absolute定位时不需要spacer，只有fixed时才需要
  return isScrolled ? <div className="h-16"></div> : null;
}
