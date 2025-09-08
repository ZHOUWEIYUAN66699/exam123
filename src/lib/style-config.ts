// RedNote 风格配置
export interface StyleOption {
  value: string;
  label: string;
  description: string;
  image: string;
  badge?: string;
  prompt?: string; // 用于生成时的提示词增强
}

export interface StyleCategory {
  title: string;
  styles: StyleOption[];
}

export const redNoteStyleCategories: StyleCategory[] = [
  {
    title: "基础选项",
    styles: [
      {
        value: "none",
        label: "无样式",
        description: "不应用任何特定样式，保持原始效果",
        image: "/style-images/no-style.svg",
        prompt: ""
      }
    ]
  },
  {
    title: "RedNote 热门",
    styles: [
      {
        value: "miyazaki",
        label: "宫崎骏风格",
        description: "Studio Ghibli 温暖水彩风格",
        image: "/styles/rednote-miyazaki.webp",
        badge: "HOT",
        prompt: "Studio Ghibli style, watercolor painting, soft colors, dreamy atmosphere"
      },
      {
        value: "apple-id-photo",
        label: "苹果ID照片",
        description: "简约专业证件照风格",
        image: "/styles/rednote-apple-id.webp",
        badge: "NEW",
        prompt: "clean professional portrait, minimalist style, white background"
      },
      {
        value: "pets-id-photo",
        label: "宠物证件照",
        description: "可爱宠物写真风格",
        image: "/styles/rednote-pets-id.webp",
        badge: "NEW",
        prompt: "cute pet portrait, professional pet photography, clean background"
      },
      {
        value: "powerpuff-girls",
        label: "飞天小女警",
        description: "卡通网络动画风格",
        image: "/styles/rednote-powerpuff.webp",
        prompt: "The Powerpuff Girls style, cartoon network animation, bright colors"
      },
      {
        value: "cat-trip",
        label: "猫咪旅行",
        description: "奇幻猫咪冒险风格",
        image: "/styles/rednote-cat-trip.webp",
        prompt: "whimsical cat adventure, travel photography, cute cat"
      },
      {
        value: "anime-action-figure",
        label: "动漫手办",
        description: "收藏级手办美学",
        image: "/styles/rednote-anime-figure.webp",
        prompt: "anime action figure style, collectible figure aesthetic, detailed sculpting"
      },
      {
        value: "van-gogh",
        label: "梵高油画",
        description: "后印象派艺术风格",
        image: "/styles/rednote-van-gogh.webp",
        prompt: "Van Gogh oil painting style, post-impressionist art, expressive brushstrokes"
      },
      {
        value: "q-style",
        label: "Q版风格",
        description: "可爱Q版角色设计",
        image: "/styles/rednote-q-style.webp",
        prompt: "Q style, cute chibi character design, kawaii aesthetic"
      },
      {
        value: "anime",
        label: "动漫风格",
        description: "日式动漫角色风格",
        image: "/styles/rednote-anime.webp",
        prompt: "anime style, Japanese animation, manga aesthetic"
      },
      {
        value: "pixel-art",
        label: "像素艺术",
        description: "复古8位游戏风格",
        image: "/styles/rednote-pixel.webp",
        prompt: "pixel art style, retro 8-bit game aesthetic, pixelated"
      },
      {
        value: "snoopy",
        label: "史努比",
        description: "经典花生漫画风格",
        image: "/styles/rednote-snoopy.webp",
        prompt: "Snoopy style, Peanuts comic strip aesthetic, simple line art"
      },
      {
        value: "irasutoya",
        label: "插画风格",
        description: "日式插画风格",
        image: "/styles/rednote-irasutoya.webp",
        prompt: "Japanese illustration style, clean vector art, simple and cute"
      },
      {
        value: "q-emoticons",
        label: "Q版表情包",
        description: "表情丰富的emoji风格",
        image: "/styles/rednote-q-emoticons.webp",
        prompt: "Q emoticons style, expressive emoji, cute sticker design"
      },
      {
        value: "3d-style",
        label: "3D风格",
        description: "立体3D渲染风格",
        image: "/styles/rednote-3d-style.webp",
        prompt: "3D style, three-dimensional rendering, volumetric lighting"
      },
      {
        value: "instax-photo",
        label: "拍立得照片",
        description: "即时相机照片风格",
        image: "/styles/rednote-instax.webp",
        prompt: "Instax photo style, instant camera aesthetic, vintage polaroid"
      },
      {
        value: "action-figures-blister-pack",
        label: "手办包装",
        description: "玩具包装美学",
        image: "/styles/rednote-blister-pack.webp",
        prompt: "action figure blister pack, toy packaging aesthetic, collectible display"
      },
      {
        value: "comics",
        label: "漫画风格",
        description: "四格漫画风格",
        image: "/styles/rednote-comics.webp",
        prompt: "comic book style, four-panel comic, cartoon illustration"
      },
      {
        value: "animal-crossing",
        label: "动物森友会",
        description: "任天堂游戏角色风格",
        image: "/styles/rednote-animal-crossing.webp",
        prompt: "Animal Crossing style, Nintendo game character, cute and colorful"
      },
      {
        value: "disney",
        label: "迪士尼",
        description: "迪士尼动画风格",
        image: "/styles/rednote-disney.webp",
        prompt: "Disney animation style, classic Disney aesthetic, magical and whimsical"
      },
      {
        value: "pixar",
        label: "皮克斯",
        description: "皮克斯3D动画风格",
        image: "/styles/rednote-pixar.webp",
        prompt: "Pixar 3D animation style, computer animated, emotional storytelling"
      },
      {
        value: "toy-figure",
        label: "玩具手办",
        description: "玩具手办风格",
        image: "/styles/rednote-toy-figure.webp",
        prompt: "toy figure style, collectible action figure, detailed sculpting"
      },
      {
        value: "actionfigure1",
        label: "手办风格1",
        description: "动作手办风格1",
        image: "/styles/rednote-actionfigure1.webp",
        prompt: "action figure style 1, collectible toy aesthetic"
      },
      {
        value: "actionfigure2",
        label: "手办风格2",
        description: "动作手办风格2",
        image: "/styles/rednote-actionfigure2.webp",
        prompt: "action figure style 2, detailed toy design"
      },
      {
        value: "actionfigure3",
        label: "手办风格3",
        description: "动作手办风格3",
        image: "/styles/rednote-actionfigure3.webp",
        prompt: "action figure style 3, premium collectible"
      },
      {
        value: "chibiemoji",
        label: "Q版表情",
        description: "Q版表情包风格",
        image: "/styles/rednote-chibiemoji.webp",
        prompt: "chibi emoji style, cute expression pack"
      },
      {
        value: "retrogame",
        label: "复古游戏",
        description: "复古游戏风格",
        image: "/styles/rednote-retrogame.webp",
        prompt: "retro game style, vintage gaming aesthetic"
      }
    ]
  },
  {
    title: "Avatar 头像",
    styles: [
      {
        value: "gouache-avatar",
        label: "水粉画头像",
        description: "艺术绘画肖像风格",
        image: "/styles/avatar-gouache.webp",
        prompt: "gouache painting style portrait, artistic painted portrait"
      },
      {
        value: "watercolor-avatar",
        label: "水彩风头像",
        description: "柔和水彩肖像",
        image: "/styles/avatar-watercolor.webp",
        prompt: "watercolor style portrait, soft flowing colors"
      },
      {
        value: "q-style-avatar",
        label: "Q版头像",
        description: "可爱Q版角色设计",
        image: "/styles/avatar-q-style.webp",
        prompt: "Q style avatar, cute chibi character design"
      },
      {
        value: "q-emoticons-avatar",
        label: "Q版表情包",
        description: "表情丰富的emoji风格",
        image: "/styles/avatar-q-emoticons.webp",
        prompt: "Q emoticons style, expressive emoji avatar"
      },
      {
        value: "anime-avatar",
        label: "动漫头像",
        description: "日式动漫角色风格",
        image: "/styles/avatar-anime.webp",
        prompt: "anime style avatar, Japanese animation character"
      },
      {
        value: "avatar-pope",
        label: "教皇风格",
        description: "庄严教皇肖像风格",
        image: "/styles/avatar-pope.webp",
        prompt: "pope style portrait, religious dignified avatar"
      },
      {
        value: "avatar-caricature2",
        label: "漫画风格2",
        description: "夸张漫画肖像风格",
        image: "/styles/avatar-caricature2.webp",
        prompt: "caricature style 2, exaggerated cartoon portrait"
      },
      {
        value: "avatar-qavatar",
        label: "Q版头像",
        description: "可爱Q版头像设计",
        image: "/styles/avatar-qavatar.webp",
        prompt: "Q avatar style, cute character design"
      },
      {
        value: "avatar-appavatar",
        label: "应用头像",
        description: "应用程序头像风格",
        image: "/styles/avatar-appavatar.webp",
        prompt: "app avatar style, digital profile picture"
      },
      {
        value: "avatar-sticker",
        label: "贴纸头像",
        description: "贴纸风格头像",
        image: "/styles/avatar-sticker.webp",
        prompt: "sticker style avatar, cute sticker design"
      },
      {
        value: "avatar-3dplaroid",
        label: "3D拍立得",
        description: "3D拍立得头像风格",
        image: "/styles/avatar-3dplaroid.webp",
        prompt: "3D polaroid style avatar, dimensional photo effect"
      },
      {
        value: "avatar-caricature1",
        label: "漫画风格1",
        description: "经典漫画肖像风格",
        image: "/styles/avatar-caricature1.webp",
        prompt: "caricature style 1, classic cartoon portrait"
      },
      {
        value: "avatar-fatter",
        label: "圆润风格",
        description: "圆润可爱头像风格",
        image: "/styles/avatar-fatter.webp",
        prompt: "chubby cute avatar style, round character design"
      }
    ]
  },
  {
    title: "Pets 宠物",
    styles: [
      {
        value: "pets-apple-id",
        label: "宠物证件照",
        description: "专业宠物证件照风格",
        image: "/styles/pets-apple-id.webp",
        prompt: "professional pet ID photo, clean background, portrait style"
      },
      {
        value: "pets-id-photo",
        label: "宠物写真",
        description: "可爱宠物写真风格",
        image: "/styles/pets-id-photo.webp",
        prompt: "cute pet portrait, professional pet photography, adorable"
      },
      {
        value: "pets-cat-trip",
        label: "猫咪旅行",
        description: "奇幻猫咪冒险风格",
        image: "/styles/pets-cat-trip.webp",
        prompt: "cat travel adventure, whimsical cat photography, journey"
      },
      {
        value: "pets-three-animals",
        label: "动物合影",
        description: "多只动物地标合影",
        image: "/styles/pets-three-animals.webp",
        prompt: "three animals selfie at landmark, group pet photo, travel photography"
      }
    ]
  },
  {
    title: "Fashion 时尚",
    styles: [
      {
        value: "fashion-ghibli",
        label: "时尚吉卜力",
        description: "宫崎骏风格时尚产品",
        image: "/styles/fashion-ghibli.webp",
        prompt: "Studio Ghibli style fashion product, dreamy aesthetic, magical clothing"
      },
      {
        value: "fashion-sayhello",
        label: "时尚问候",
        description: "友好时尚风格",
        image: "/styles/fashion-sayhello.webp",
        prompt: "friendly fashion style, casual wear, approachable design"
      },
      {
        value: "fashion-powerpuff",
        label: "飞天小女警时尚",
        description: "超级英雄时尚风格",
        image: "/styles/fashion-powerpuff.webp",
        prompt: "The Powerpuff Girls fashion style, superhero clothing, colorful design"
      },
      {
        value: "fashion-anime-figure",
        label: "动漫手办时尚",
        description: "手办风格时尚设计",
        image: "/styles/fashion-anime-figure.webp",
        prompt: "anime action figure fashion style, collectible clothing design"
      },
      {
        value: "fashion-q-3d",
        label: "Q版3D时尚",
        description: "Q版3D风格时尚",
        image: "/styles/fashion-q-3d.webp",
        prompt: "Q style 3D fashion, cute character clothing, kawaii design"
      },
      {
        value: "fashion-anime",
        label: "动漫时尚",
        description: "动漫风格时尚设计",
        image: "/styles/fashion-anime.webp",
        prompt: "anime style fashion design, Japanese animation aesthetic"
      },
      {
        value: "fashion-white-bg",
        label: "白底时尚",
        description: "简约白底产品展示",
        image: "/styles/fashion-white-bg.webp",
        prompt: "clean white background product photography, minimalist fashion"
      },
      {
        value: "fashion-highcol",
        label: "高饱和时尚",
        description: "高饱和度色彩时尚",
        image: "/styles/fashion-highcol.webp",
        prompt: "high saturation fashion, vibrant colors, bold design"
      },
      {
        value: "fashion-pearl-earring",
        label: "珍珠耳环穿搭",
        description: "珍珠耳环穿搭示例",
        image: "/styles/fashion-pearl-earring.webp",
        prompt: "pearl earring outfit example, elegant fashion, jewelry styling"
      }
    ]
  },
  {
    title: "Animation 动画",
    styles: [
      {
        value: "animation-miyazaki",
        label: "宫崎骏动画",
        description: "Studio Ghibli 动画风格",
        image: "/styles/animation-miyazaki.webp",
        prompt: "Studio Ghibli animation style, Miyazaki aesthetic, watercolor animation"
      },
      {
        value: "animation-powerpuff",
        label: "飞天小女警",
        description: "卡通网络动画风格",
        image: "/styles/animation-powerpuff.webp",
        prompt: "The Powerpuff Girls animation style, cartoon network, superhero girls"
      },
      {
        value: "animation-snoopy",
        label: "史努比动画",
        description: "经典花生漫画风格",
        image: "/styles/animation-snoopy.webp",
        prompt: "Snoopy animation style, Peanuts comic strip, simple line art"
      },
      {
        value: "animation-irasutoya",
        label: "插画动画",
        description: "日式插画动画风格",
        image: "/styles/animation-irasutoya.webp",
        prompt: "Japanese illustration animation style, clean vector animation"
      },
      {
        value: "animation-animal-crossing",
        label: "动物森友会",
        description: "任天堂游戏动画风格",
        image: "/styles/animation-animal-crossing.webp",
        prompt: "Animal Crossing animation style, Nintendo game character animation"
      },
      {
        value: "animation-disney",
        label: "迪士尼动画",
        description: "迪士尼动画风格",
        image: "/styles/animation-disney.webp",
        prompt: "Disney animation style, classic Disney aesthetic, magical animation"
      },
      {
        value: "animation-pixar",
        label: "皮克斯动画",
        description: "皮克斯3D动画风格",
        image: "/styles/animation-pixar.webp",
        prompt: "Pixar 3D animation style, computer animated, emotional storytelling"
      },
      {
        value: "animation-caricature2",
        label: "漫画风格2",
        description: "漫画角色动画风格",
        image: "/styles/animation-caricature2.webp",
        prompt: "caricature animation style 2, exaggerated character animation"
      },
      {
        value: "animation-caricature1",
        label: "漫画风格1",
        description: "漫画角色动画风格",
        image: "/styles/animation-caricature1.webp",
        prompt: "caricature animation style 1, cartoon character animation"
      },
      {
        value: "animation-custom-figure",
        label: "自定义手办",
        description: "自定义动漫手办风格",
        image: "/styles/animation-custom-figure.webp",
        prompt: "custom anime figure from photo, personalized collectible"
      },
      {
        value: "animation-pokemon",
        label: "宝可梦风格",
        description: "宝可梦动画风格",
        image: "/styles/animation-pokemon.webp",
        prompt: "Pokemon style animation, cute creature design"
      },
      {
        value: "animation-nostalgic-poster",
        label: "怀旧海报",
        description: "怀旧动漫海报风格",
        image: "/styles/animation-nostalgic-poster.webp",
        prompt: "nostalgic anime poster style, vintage animation aesthetic"
      },
      {
        value: "animation-manga-panel",
        label: "漫画分镜",
        description: "双格漫画分镜风格",
        image: "/styles/animation-manga-panel.webp",
        prompt: "two panel manga style, comic strip layout"
      },
      {
        value: "animation-naruto-stickers",
        label: "火影贴纸",
        description: "火影忍者贴纸风格",
        image: "/styles/animation-naruto-stickers.webp",
        prompt: "Naruto stickers style, anime character stickers"
      },
      {
        value: "animation-chibi-emoji",
        label: "Q版表情包",
        description: "Q版表情包动画风格",
        image: "/styles/animation-chibi-emoji.webp",
        prompt: "chibi emoji pack style, cute expression animation"
      },
      {
        value: "animation-university-mascot",
        label: "大学吉祥物",
        description: "大学吉祥物动画风格",
        image: "/styles/animation-university-mascot.webp",
        prompt: "university mascot animation style, school character design"
      },
      {
        value: "animation-chibi-sticker",
        label: "Q版贴纸包",
        description: "Q版角色贴纸包风格",
        image: "/styles/animation-chibi-sticker.webp",
        prompt: "chibi character sticker pack, cute anime stickers"
      },
      {
        value: "animation-pixar-godfather",
        label: "皮克斯教父",
        description: "皮克斯风格教父场景",
        image: "/styles/animation-pixar-godfather.webp",
        prompt: "Pixar style Godfather scene, 3D animated movie parody"
      }
    ]
  },
  {
    title: "Art 艺术",
    styles: [
      {
        value: "van-gogh",
        label: "梵高油画",
        description: "后印象派艺术风格",
        image: "/styles/rednote-van-gogh.webp",
        prompt: "Van Gogh oil painting style, post-impressionist art"
      },
      {
        value: "pixel-art",
        label: "像素艺术",
        description: "复古8位游戏风格",
        image: "/styles/rednote-pixel.webp",
        prompt: "pixel art style, retro 8-bit game aesthetic"
      },
      {
        value: "q-style",
        label: "Q版风格",
        description: "可爱Q版角色设计",
        image: "/styles/rednote-q-style.webp",
        prompt: "Q style, cute chibi character design"
      },
      {
        value: "irasutoya",
        label: "插画风格",
        description: "日式插画风格",
        image: "/styles/rednote-irasutoya.webp",
        prompt: "Japanese illustration style, clean vector art"
      }
    ]
  },
  {
    title: "Meme 表情包",
    styles: [
      {
        value: "soyjak-meme",
        label: "Soyjak表情包",
        description: "网络流行表情包风格",
        image: "/styles/meme-soyjak.webp",
        prompt: "Soyjak meme style, internet meme aesthetic, wojak variant"
      },
      {
        value: "wojak-meme",
        label: "Wojak表情包",
        description: "经典网络表情包",
        image: "/styles/meme-wojak.webp",
        prompt: "Wojak meme style, classic internet meme, feels guy"
      },
      {
        value: "rage-face",
        label: "暴走表情",
        description: "经典暴走漫画风格",
        image: "/styles/meme-rage-face.webp",
        prompt: "rage face meme style, classic rage comic, internet culture"
      },
      {
        value: "trollface",
        label: "巨魔脸",
        description: "经典巨魔表情包",
        image: "/styles/meme-trollface.webp",
        prompt: "trollface meme style, classic troll meme, problem?"
      },
      {
        value: "cursed-surreal",
        label: "诅咒超现实",
        description: "诅咒和超现实表情包",
        image: "/styles/meme-cursed-surreal.webp",
        prompt: "cursed and surreal meme, disturbing internet humor"
      },
      {
        value: "surreal-meme",
        label: "超现实表情包",
        description: "超现实主义表情包",
        image: "/styles/meme-surreal.webp",
        prompt: "surreal meme style, abstract internet humor, weird"
      },
      {
        value: "cursed-meme",
        label: "诅咒表情包",
        description: "诅咒类表情包",
        image: "/styles/meme-cursed.webp",
        prompt: "cursed meme style, disturbing internet content"
      },
      {
        value: "nuked-cursed",
        label: "核爆诅咒",
        description: "核爆和诅咒表情包",
        image: "/styles/meme-nuked-cursed.webp",
        prompt: "nuked and cursed meme, heavily distorted, deep fried"
      },
      {
        value: "nuked-meme",
        label: "核爆表情包",
        description: "核爆处理表情包",
        image: "/styles/meme-nuked.webp",
        prompt: "nuked meme style, deep fried, heavily distorted"
      },
      {
        value: "disturbed-meme",
        label: "扭曲表情包",
        description: "扭曲变形表情包",
        image: "/styles/meme-disturbed.webp",
        prompt: "disturbed meme style, twisted internet humor"
      }
    ]
  },
  {
    title: "Portraits 肖像",
    styles: [
      {
        value: "harry-potter-portrait",
        label: "哈利波特肖像",
        description: "黑白肖像艺术风格",
        image: "/styles/portraits-harry-potter.webp",
        prompt: "Harry Potter black and white portrait art, magical realism, dramatic lighting"
      },
      {
        value: "bobblehead-generator",
        label: "摇头娃娃",
        description: "自拍转摇头娃娃风格",
        image: "/styles/portraits-bobblehead.webp",
        prompt: "selfie to bobblehead generator, caricature style, toy figure, exaggerated features"
      },
      {
        value: "ordinary-selfie",
        label: "普通自拍",
        description: "日常自拍风格",
        image: "/styles/portraits-ordinary-selfie.webp",
        prompt: "ordinary selfie style, casual portrait, everyday photography, natural lighting"
      },
      {
        value: "3d-snowglobe",
        label: "3D雪花球",
        description: "3D Q版雪花球情侣",
        image: "/styles/portraits-3d-snowglobe.webp",
        prompt: "3D Q style snowglobe couple, miniature scene, romantic, winter wonderland"
      },
      {
        value: "funko-pop",
        label: "Funko Pop",
        description: "Funko Pop手办风格",
        image: "/styles/portraits-funko-pop.webp",
        prompt: "Funko Pop figure style, collectible toy aesthetic, big head, vinyl figure"
      },
      {
        value: "titanic-q",
        label: "泰坦尼克Q版",
        description: "泰坦尼克Q版写实风格",
        image: "/styles/portraits-titanic-q.webp",
        prompt: "Titanic Q realistic style, movie scene recreation, romantic, ocean backdrop"
      },
      {
        value: "family-wedding",
        label: "家庭婚礼",
        description: "家庭婚礼照片Q版",
        image: "/styles/portraits-family-wedding.webp",
        prompt: "family wedding photo Q style, group portrait, celebration, formal attire"
      },
      {
        value: "action-figure-frame",
        label: "手办合影",
        description: "手办与真人合影",
        image: "/styles/portraits-action-figure-frame.webp",
        prompt: "action figure and real person in frame, mixed reality, collectible display"
      },
      {
        value: "portraits-ai-1",
        label: "AI肖像1",
        description: "AI生成肖像风格1",
        image: "/styles/portraits-ai-1.webp",
        prompt: "AI generated portrait style 1, digital art, futuristic aesthetic"
      },
      {
        value: "portraits-ai-2",
        label: "AI肖像2",
        description: "AI生成肖像风格2",
        image: "/styles/portraits-ai-2.webp",
        prompt: "AI generated portrait style 2, artistic rendering, creative interpretation"
      },
      {
        value: "portraits-ai-3",
        label: "AI肖像3",
        description: "AI生成肖像风格3",
        image: "/styles/portraits-ai-3.webp",
        prompt: "AI generated portrait style 3, stylized portrait, modern art"
      },
      {
        value: "portraits-tuzi",
        label: "兔子风格",
        description: "兔子角色肖像风格",
        image: "/styles/portraits-tuzi.webp",
        prompt: "rabbit character portrait style, cute animal persona, kawaii aesthetic"
      }
    ]
  },
  {
    title: "3D 立体",
    styles: [
      {
        value: "3d-cute",
        label: "3D可爱",
        description: "可爱3D角色风格",
        image: "/styles/3d-cute.webp",
        prompt: "3D cute character style, adorable 3D rendering"
      },
      {
        value: "3d-caricature2",
        label: "3D漫画2",
        description: "3D漫画角色风格2",
        image: "/styles/3d-caricature2.webp",
        prompt: "3D caricature style 2, exaggerated 3D character"
      },
      {
        value: "3d-appavatar",
        label: "3D应用头像",
        description: "3D应用头像风格",
        image: "/styles/3d-appavatar.webp",
        prompt: "3D app avatar style, digital profile picture"
      },
      {
        value: "3d-polaroid",
        label: "3D拍立得",
        description: "3D拍立得照片风格",
        image: "/styles/3d-polaroid.webp",
        prompt: "3D polaroid photo style, instant camera aesthetic"
      },
      {
        value: "3d-caricature1",
        label: "3D漫画1",
        description: "3D漫画角色风格1",
        image: "/styles/3d-caricature1.webp",
        prompt: "3D caricature style 1, cartoon 3D character"
      },
      {
        value: "3d-pixar",
        label: "3D皮克斯",
        description: "皮克斯3D风格",
        image: "/styles/3d-pixar.webp",
        prompt: "3D Pixar style, computer animation, emotional storytelling"
      },
      {
        value: "3d-cyberpunk",
        label: "3D赛博朋克",
        description: "赛博朋克微缩模型",
        image: "/styles/3d-cyberpunk.webp",
        prompt: "cyberpunk tilt shift miniature, 3D futuristic scene"
      }
    ]
  },
  {
    title: "Photography 摄影",
    styles: [
      {
        value: "photography-frosted-glass",
        label: "磨砂玻璃",
        description: "磨砂玻璃剪影效果",
        image: "/styles/photography-frosted-glass.webp",
        prompt: "blurred silhouette frosted glass effect, artistic photography, soft lighting"
      },
      {
        value: "photography-3d-pop-out",
        label: "3D弹出效果",
        description: "3D透视弹出效果",
        image: "/styles/photography-3d-pop-out.webp",
        prompt: "perspective 3D pop out effect, dimensional photography, depth illusion"
      },
      {
        value: "photography-three-animals",
        label: "动物地标合影",
        description: "三只动物地标自拍",
        image: "/styles/photography-three-animals.webp",
        prompt: "three animals selfie at landmark, group pet photography, travel photo"
      },
      {
        value: "photography-instagram-frame",
        label: "Instagram相框",
        description: "Instagram相框珍珠耳环",
        image: "/styles/photography-instagram-frame.webp",
        prompt: "Instagram frame pearl earring style, social media aesthetic, fashion photography"
      },
      {
        value: "photography-cloud-art",
        label: "云朵艺术",
        description: "云朵艺术长城龙",
        image: "/styles/photography-cloud-art.webp",
        prompt: "cloud art dragon Great Wall, sky photography, artistic clouds"
      },
      {
        value: "photography-35mm-moscow",
        label: "35mm莫斯科",
        description: "35mm莫斯科飞岛",
        image: "/styles/photography-35mm-moscow.webp",
        prompt: "35mm Moscow flying island, film photography, surreal landscape"
      },
      {
        value: "photography-fashion-cover",
        label: "时尚封面",
        description: "时尚设计封面",
        image: "/styles/photography-fashion-cover.webp",
        prompt: "fashion design cover, magazine style, professional fashion photography"
      }
    ]
  },
  {
    title: "Architecture 建筑",
    styles: [
      {
        value: "architecture-starbucks-building",
        label: "星巴克建筑",
        description: "微缩星巴克杯建筑",
        image: "/styles/architecture-starbucks-building.webp",
        prompt: "miniature Starbucks cup building, architectural model, creative design"
      },
      {
        value: "architecture-lego-shanghai",
        label: "乐高上海",
        description: "乐高上海外滩",
        image: "/styles/architecture-lego-shanghai.webp",
        prompt: "LEGO Shanghai Bund, brick architecture, miniature cityscape"
      },
      {
        value: "architecture-country-diorama",
        label: "乡村立体模型",
        description: "玩具盒乡村立体模型",
        image: "/styles/architecture-country-diorama.webp",
        prompt: "country diorama in toy box, miniature landscape, detailed model"
      }
    ]
  },
  {
    title: "Digital Art 数字艺术",
    styles: [
      {
        value: "digital-knitted-doll",
        label: "针织娃娃",
        description: "可爱舒适针织娃娃",
        image: "/styles/digital-knitted-doll.webp",
        prompt: "cute cozy knitted doll, soft textile art, handmade aesthetic"
      },
      {
        value: "digital-case",
        label: "手机壳设计",
        description: "创意手机壳设计",
        image: "/styles/digital-case.webp",
        prompt: "creative phone case design, product design, modern aesthetic"
      },
      {
        value: "digital-double-exposure",
        label: "双重曝光",
        description: "双重曝光艺术效果",
        image: "/styles/digital-double-exposure.webp",
        prompt: "double exposure art effect, layered imagery, artistic photography"
      },
      {
        value: "digital-enamel-pins",
        label: "珐琅徽章",
        description: "爱因斯坦珐琅徽章",
        image: "/styles/digital-enamel-pins.webp",
        prompt: "Einstein enamel pins, collectible badge design, metal craft"
      },
      {
        value: "digital-underwater-popsicle",
        label: "水下棒棒糖",
        description: "超现实水下棒棒糖场景",
        image: "/styles/digital-underwater-popsicle.webp",
        prompt: "surreal underwater popsicle scene, fantasy art, dreamlike imagery"
      },
      {
        value: "digital-business-card",
        label: "商务名片",
        description: "代码风格商务名片",
        image: "/styles/digital-business-card.webp",
        prompt: "business card code style, tech design, programming aesthetic"
      },
      {
        value: "digital-keychain-chibi",
        label: "Q版钥匙扣",
        description: "Q版角色钥匙扣",
        image: "/styles/digital-keychain-chibi.webp",
        prompt: "chibi character keychain, cute accessory design, kawaii style"
      },
      {
        value: "digital-flat-sticker",
        label: "平面贴纸",
        description: "珍珠耳环平面贴纸",
        image: "/styles/digital-flat-sticker.webp",
        prompt: "flat sticker pearl earring, minimalist design, clean graphics"
      },
      {
        value: "digital-rpg-card",
        label: "RPG卡牌",
        description: "RPG卡牌设计师",
        image: "/styles/digital-rpg-card.webp",
        prompt: "RPG card designer, game art, fantasy card design"
      },
      {
        value: "digital-keycap-diorama",
        label: "键帽立体模型",
        description: "ESC键帽立体模型",
        image: "/styles/digital-keycap-diorama.webp",
        prompt: "ESC keycap diorama, miniature scene, mechanical keyboard art"
      }
    ]
  },
  {
    title: "E-commerce 电商",
    styles: [
      {
        value: "ecommerce-1",
        label: "电商风格1",
        description: "专业产品展示风格1",
        image: "/styles/ecommerce-1.webp",
        prompt: "professional product photography style 1, e-commerce display, clean background"
      },
      {
        value: "ecommerce-2",
        label: "电商风格2",
        description: "专业产品展示风格2",
        image: "/styles/ecommerce-2.webp",
        prompt: "professional product photography style 2, commercial display, marketing image"
      },
      {
        value: "ecommerce-3",
        label: "电商风格3",
        description: "专业产品展示风格3",
        image: "/styles/ecommerce-3.webp",
        prompt: "professional product photography style 3, retail display, product showcase"
      },
      {
        value: "ecommerce-4",
        label: "电商风格4",
        description: "专业产品展示风格4",
        image: "/styles/ecommerce-4.webp",
        prompt: "professional product photography style 4, online store display, commercial art"
      }
    ]
  },
  {
    title: "Tools 工具",
    styles: [
      {
        value: "tools-background-remover",
        label: "背景移除",
        description: "背景移除工具效果",
        image: "/styles/tools-background-remover.webp",
        prompt: "background remover tool effect, clean cutout, transparent background"
      },
      {
        value: "tools-upscale",
        label: "图片放大",
        description: "AI图片放大效果",
        image: "/styles/tools-upscale.webp",
        prompt: "AI image upscale effect, enhanced resolution, quality improvement"
      },
      {
        value: "tools-retexture-glass",
        label: "玻璃材质",
        description: "玻璃材质重新纹理",
        image: "/styles/tools-retexture-glass.webp",
        prompt: "glass phone retexture, material design, transparent effect"
      },
      {
        value: "tools-master-oats",
        label: "燕麦广告",
        description: "燕麦大师广告风格",
        image: "/styles/tools-master-oats.webp",
        prompt: "Master Oats advertisement style, food marketing, product promotion"
      }
    ]
  }
];

// 获取样式的提示词增强
export function getStylePrompt(styleValue: string): string {
  for (const category of redNoteStyleCategories) {
    const style = category.styles.find(s => s.value === styleValue);
    if (style?.prompt) {
      return style.prompt;
    }
  }
  return "";
}

// 获取所有样式选项（扁平化）
export function getAllStyles(): StyleOption[] {
  return redNoteStyleCategories.flatMap(category => category.styles);
}

// 根据搜索查询过滤样式
export function filterStyles(query: string): StyleCategory[] {
  if (!query.trim()) {
    return redNoteStyleCategories;
  }
  
  const lowerQuery = query.toLowerCase();
  
  return redNoteStyleCategories.map(category => ({
    ...category,
    styles: category.styles.filter(style => 
      style.label.toLowerCase().includes(lowerQuery) ||
      style.description.toLowerCase().includes(lowerQuery) ||
      style.value.toLowerCase().includes(lowerQuery)
    )
  })).filter(category => category.styles.length > 0);
}
