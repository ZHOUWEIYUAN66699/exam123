"use client";

import { Check, Loader } from "lucide-react";
import { PricingItem, Pricing as PricingType } from "@/types/blocks/pricing";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Icon from "@/components/icon";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAppContext } from "@/contexts/app";
import { useLocale } from "next-intl";

// 检测是否为用量相关特性
const isUsageFeature = (feature: string): boolean => {
  const usagePatterns = [
    /每月\d+积分/,           // 每月XX积分
    /每年\d+积分/,           // 每年XX积分  
    /~\s*\d+次/,             // ~ XX次
    /\d+次图片生成/,         // XX次图片生成
    /\d+次视频生成/,         // XX次视频生成
    /积分\d+天后过期/,       // 积分XX天后过期
    /\d+天后过期/,           // XX天后过期
  ];
  
  return usagePatterns.some(pattern => pattern.test(feature));
};

export default function Pricing({ pricing }: { pricing: PricingType }) {
  if (pricing.disabled) {
    return null;
  }

  const locale = useLocale();

  const { user, setShowSignModal } = useAppContext();

  const [group, setGroup] = useState(() => {
    // First look for a group with is_featured set to true
    const featuredGroup = pricing.groups?.find((g) => g.is_featured);
    // If no featured group exists, fall back to the first group
    return featuredGroup?.name || pricing.groups?.[0]?.name;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [productId, setProductId] = useState<string | null>(null);

  const handleCheckout = async (item: PricingItem, cn_pay: boolean = false) => {
    try {
      if (!user) {
        setShowSignModal(true);
        return;
      }

      const params = {
        product_id: item.product_id,
        currency: cn_pay ? "cny" : item.currency,
        locale: locale || "en",
      };

      setIsLoading(true);
      setProductId(item.product_id);

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(params),
      });

      if (response.status === 401) {
        setIsLoading(false);
        setProductId(null);

        setShowSignModal(true);
        return;
      }

      const { code, message, data } = await response.json();
      if (code !== 0) {
        toast.error(message);
        return;
      }

      const { checkout_url } = data;
      if (!checkout_url) {
        toast.error("checkout failed");
        return;
      }

      window.location.href = checkout_url;
    } catch (e) {
      console.log("checkout failed: ", e);

      toast.error("checkout failed");
    } finally {
      setIsLoading(false);
      setProductId(null);
    }
  };

  useEffect(() => {
    if (pricing.items) {
      const featuredItem = pricing.items.find((i) => i.is_featured);
      setProductId(featuredItem?.product_id || pricing.items[0]?.product_id);
      setIsLoading(false);
    }
  }, [pricing.items]);

  return (
    <section id={pricing.name} className="py-16">
      <div className="container">
        <div className="mx-auto mb-16 text-center max-w-3xl">
          <h2 className="mb-6 text-4xl font-bold lg:text-5xl bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
            {pricing.title}
          </h2>
          <p className="text-muted-foreground lg:text-xl leading-relaxed">
            {pricing.description}
          </p>
        </div>
        <div className="max-w-7xl mx-auto flex flex-col items-center">
          {pricing.groups && pricing.groups.length > 0 && (
            <div className="flex h-14 mb-16 items-center rounded-full bg-gradient-to-r from-gray-100 to-gray-200 p-1.5 text-lg shadow-inner">
              <RadioGroup
                value={group}
                className={`h-full grid-cols-${pricing.groups.length}`}
                onValueChange={(value) => {
                  setGroup(value);
                }}
              >
                {pricing.groups.map((item, i) => {
                  return (
                    <div
                      key={i}
                      className='h-full rounded-full transition-all duration-300 ease-in-out has-[button[data-state="checked"]]:bg-gradient-to-r has-[button[data-state="checked"]]:from-blue-500 has-[button[data-state="checked"]]:to-blue-600 has-[button[data-state="checked"]]:shadow-lg'
                    >
                      <RadioGroupItem
                        value={item.name || ""}
                        id={item.name}
                        className="peer sr-only"
                      />
                      <Label
                        htmlFor={item.name}
                        className="flex h-full cursor-pointer items-center justify-center px-6 font-semibold text-gray-600 peer-data-[state=checked]:text-white transition-colors duration-300"
                      >
                        {item.title}
                        {item.label && (
                          <Badge
                            variant="outline"
                            className="border-current bg-current/10 px-2 ml-2 text-current text-xs rounded-full"
                          >
                            {item.label}
                          </Badge>
                        )}
                      </Label>
                    </div>
                  );
                })}
              </RadioGroup>
            </div>
          )}
          <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 justify-items-center gap-6 items-stretch">
            {pricing.items?.map((item, index) => {
              if (item.group && item.group !== group) {
                return null;
              }

              return (
                <div
                  key={index}
                  className={`relative rounded-xl p-6 w-full max-w-sm min-h-[600px] flex flex-col transition-all duration-300 hover:shadow-lg ${
                    item.is_featured
                      ? "border-blue-500 border-2 bg-gradient-to-br from-blue-50 to-white text-card-foreground shadow-xl transform hover:scale-105"
                      : "border-muted border bg-background hover:border-blue-200 hover:shadow-md"
                  }`}
                >
                  {item.label && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <Badge
                        variant="default"
                        className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-1.5 font-semibold border-0 shadow-lg rounded-full"
                      >
                        {item.label}
                      </Badge>
                    </div>
                  )}
                  <div className="flex flex-1 flex-col justify-between gap-5">
                    <div>
                      <div className="flex flex-col items-center mb-4">
                        {item.title && (
                          <h3 className="text-xl font-semibold mb-2">
                            {item.title}
                          </h3>
                        )}
                        {item.description && (
                          <p className="text-center text-muted-foreground text-sm mb-4">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center justify-center mb-6">
                        {item.price && (
                          <div className="text-center">
                            <span className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                              {item.price}
                            </span>
                            {item.unit && (
                              <span className="text-muted-foreground font-medium ml-2 text-base">
                                {item.unit}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      {item.features && (
                        <ul className="flex flex-col gap-3 mb-6">
                          {item.features.map((feature, fi) => {
                            const showCheckmark = !isUsageFeature(feature);
                            return (
                              <li className="flex gap-3 items-start" key={`feature-${fi}`}>
                                {showCheckmark && (
                                  <Check className="mt-0.5 size-4 shrink-0 text-blue-500" />
                                )}
                                {!showCheckmark && (
                                  <div className="mt-0.5 size-4 shrink-0" />
                                )}
                                <span className="text-sm text-gray-700">{feature}</span>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      {item.cn_amount && item.cn_amount > 0 ? (
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-3 border border-gray-200">
                          <span className="text-sm font-medium text-gray-700">人民币支付</span>
                          <div
                            className="inline-block p-2 hover:cursor-pointer hover:bg-gray-100 rounded-lg transition-colors duration-200 hover:shadow-sm"
                            onClick={() => {
                              if (isLoading) {
                                return;
                              }
                              handleCheckout(item, true);
                            }}
                          >
                            <img
                              src="/imgs/cnpay.png"
                              alt="cnpay"
                              className="w-20 h-10 rounded-md"
                            />
                          </div>
                        </div>
                      ) : null}
                      {item.button && (
                        <Button
                          className={`w-full flex items-center justify-center gap-2 font-semibold py-3 rounded-lg transition-all duration-200 ${
                            item.is_featured 
                              ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-0 shadow-lg hover:shadow-xl" 
                              : "border-blue-200 hover:border-blue-500 hover:bg-blue-50"
                          }`}
                          variant={item.is_featured ? "default" : "outline"}
                          disabled={isLoading}
                          onClick={() => {
                            if (isLoading) {
                              return;
                            }
                            handleCheckout(item);
                          }}
                        >
                          <span>{item.button.title}</span>
                          {isLoading && productId === item.product_id && (
                            <Loader className="ml-2 h-4 w-4 animate-spin" />
                          )}
                          {!isLoading && item.button.icon && (
                            <Icon name={item.button.icon} className="size-4" />
                          )}
                        </Button>
                      )}
                      {item.tip && (
                        <p className="text-center text-muted-foreground text-xs mt-3">
                          {item.tip}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
