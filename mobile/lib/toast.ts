import Toast from "react-native-toast-message";

export const showSuccessToast = (title: string, description?: string): void => {
  Toast.show({
    type: "success",
    text1: title,
    text2: description,
    position: "top",
  });
};

export const showErrorToast = (title: string, description?: string): void => {
  Toast.show({
    type: "error",
    text1: title,
    text2: description,
    position: "top",
  });
};
