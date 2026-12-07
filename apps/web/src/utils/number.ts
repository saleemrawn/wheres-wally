const getOrdinalSuffix = (number: number): string => {
  const lastDigit = number % 10;
  const lastTwoDigits = number % 100;

  if (lastDigit === 1 && lastTwoDigits !== 11) {
    return number + "st";
  }

  if (lastDigit === 2 && lastTwoDigits !== 12) {
    return number + "nd";
  }

  if (lastDigit === 3 && lastTwoDigits !== 13) {
    return number + "rd";
  }

  return number + "th";
};

const padZero = (num: number): string => String(num).padStart(2, "0");

const formatTime = (ms: number): string => {
  const hours = padZero(Math.floor(ms / 3600000));
  const minutes = padZero(Math.floor(ms / 60000) % 60);
  const seconds = padZero(Math.floor(ms / 1000) % 60);

  return `${hours}:${minutes}:${seconds}`;
};

export { getOrdinalSuffix, padZero, formatTime };
