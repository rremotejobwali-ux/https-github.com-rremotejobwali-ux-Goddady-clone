import { Domain } from "../types";

export const checkBasicAvailability = (query: string): Domain[] => {
  const cleanQuery = query.toLowerCase().replace(/[^a-z0-9-]/g, '');
  const tlds = ['com', 'net', 'org', 'store', 'tech'];
  
  const results: Domain[] = tlds.map(tld => {
    // Simulate randomness: 70% chance it's taken if it's a common word, else available
    // For demo purposes, let's make the exact typed domain (if entered with extension) taken usually.
    
    const fullName = `${cleanQuery}.${tld}`;
    const isTaken = Math.random() > 0.7; 
    
    let price = 0;
    if (tld === 'com') price = 19.99;
    else if (tld === 'net') price = 14.99;
    else if (tld === 'org') price = 12.99;
    else if (tld === 'tech') price = 49.99;
    else price = 4.99;

    // Premium randomizer
    const isPremium = Math.random() > 0.9;
    if (isPremium) price = price * 100;

    return {
      name: fullName,
      extension: tld,
      price: parseFloat(price.toFixed(2)),
      isAvailable: !isTaken,
      isPremium
    };
  });

  return results;
};
