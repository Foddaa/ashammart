const normalizeGender = (gender) => String(gender || "UNISEX").trim().toUpperCase();

export const categoryMatchesProductGender = (categoryGender, productGender) => {
  const category = normalizeGender(categoryGender);
  const product = normalizeGender(productGender);
  return category === "UNISEX" || category === product;
};

export const categoryGenderError = (categoryGender, productGender) => {
  const category = normalizeGender(categoryGender);
  const product = normalizeGender(productGender);
  const genderLabels = { MEN: "Men", WOMEN: "Women", KIDS: "Kids", UNISEX: "Unisex" };
  const categoryLabel = genderLabels[category] || category;
  const productLabel = genderLabels[product] || product;
  return `A ${categoryLabel} category can't be used for a ${productLabel} product. Choose a ${productLabel} or Unisex category.`;
};
