const FEE_RATE = 0.1;

function generateReferralCode() {
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = 'MG-';
  for (let i = 0; i < 6; i += 1) {
    code += alpha[Math.floor(Math.random() * alpha.length)];
  }
  return code;
}

function toDecimal(value) {
  return Number(parseFloat(value || 0).toFixed(2));
}

module.exports = {
  FEE_RATE,
  generateReferralCode,
  toDecimal,
};
