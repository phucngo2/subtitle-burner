export const isFileExtensionInvalid = (
  filePath: string,
  fileExtensions: string[],
) => {
  if (!filePath) return false;
  let fileExtension = filePath.split(".").pop();
  if (fileExtension && fileExtensions.includes(fileExtension)) {
    return false;
  }
  return true;
};

export const getFileValidator = ({
  fieldName,
  fileExtensions,
  isRequired = true,
}: {
  fieldName: string;
  fileExtensions?: string[];
  isRequired?: boolean;
}) => ({
  onChange: ({ value }: { value: string }) => {
    if (!value && isRequired) {
      return `The '${fieldName}' field is required!`;
    }
    if (
      value &&
      fileExtensions &&
      isFileExtensionInvalid(value, fileExtensions)
    ) {
      return `File extension must be either: ${fileExtensions.join(", ")}!`;
    }
    return undefined;
  },
});
