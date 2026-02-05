// 通用函数：递归翻译 cases 数组中的所有文本字段
export const translateCases = (cases: any[], t: (key: string) => any, baseKey: string = ''): any[] => {
  return cases.map((caseItem, index) => {
    const caseKey = baseKey ? `${baseKey}.case${index + 1}` : `case${index + 1}`;
    const translatedCase: any = {
      ...caseItem,
      id: caseItem.id,
      layoutType: caseItem.layoutType
    };

    // 翻译基本字段
    if (caseItem.title) {
      translatedCase.title = t(`${caseKey}.title`) || caseItem.title;
    }
    if (caseItem.subtitle) {
      translatedCase.subtitle = t(`${caseKey}.subtitle`) || caseItem.subtitle;
    }
    if (caseItem.description) {
      translatedCase.description = t(`${caseKey}.description`) || caseItem.description;
    }

    // 翻译 images 数组
    if (caseItem.images) {
      translatedCase.images = caseItem.images.map((img: any, imgIndex: number) => {
        const imgKey = `${caseKey}.images.${imgIndex}`;
        const translatedImg: any = { ...img };
        
        if (img.title) {
          translatedImg.title = t(`${imgKey}.title`) || img.title;
        }
        if (img.alt) {
          translatedImg.alt = t(`${imgKey}.alt`) || img.alt;
        }
        if (img.left) {
          translatedImg.left = {
            ...img.left,
            title: t(`${imgKey}.left.title`) || img.left.title,
            alt: t(`${imgKey}.left.alt`) || img.left.alt
          };
        }
        if (img.right) {
          translatedImg.right = {
            ...img.right,
            title: t(`${imgKey}.right.title`) || img.right.title,
            alt: t(`${imgKey}.right.alt`) || img.right.alt
          };
        }
        
        return translatedImg;
      });
    }

    // 翻译 comparisonSections
    if (caseItem.comparisonSections) {
      translatedCase.comparisonSections = caseItem.comparisonSections.map((section: any, sectionIndex: number) => {
        const sectionKey = `${caseKey}.comparisonSections.${sectionIndex}`;
        const translatedSection: any = {
          ...section,
          title: t(`${sectionKey}.title`) || section.title,
          description: t(`${sectionKey}.description`) || section.description
        };

        if (section.images) {
          translatedSection.images = section.images.map((img: any, imgIndex: number) => {
            const imgKey = `${sectionKey}.images.${imgIndex}`;
            const translatedImg: any = { ...img };
            
            if (img.title) {
              translatedImg.title = t(`${imgKey}.title`) || img.title;
            }
            if (img.alt) {
              translatedImg.alt = t(`${imgKey}.alt`) || img.alt;
            }
            if (img.left) {
              translatedImg.left = {
                ...img.left,
                title: t(`${imgKey}.left.title`) || img.left.title,
                alt: t(`${imgKey}.left.alt`) || img.left.alt
              };
            }
            if (img.right) {
              translatedImg.right = {
                ...img.right,
                title: t(`${imgKey}.right.title`) || img.right.title,
                alt: t(`${imgKey}.right.alt`) || img.right.alt
              };
            }
            
            return translatedImg;
          });
        }

        return translatedSection;
      });
    }

    return translatedCase;
  });
};
