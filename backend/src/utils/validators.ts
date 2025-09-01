export const validateName = (name: string): boolean => {
    return name.length >= 10 && name.length <= 60;
  };
  
  export const validateAddress = (address: string): boolean => {
    return address.length <= 400;
  };
  
  export const validatePassword = (password: string): boolean => {
    const lengthValid = password.length >= 8 && password.length <= 16;
    const hasUppercase = /[A-Z]/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    return lengthValid && hasUppercase && hasSpecialChar;
  };
  
  export const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };
  