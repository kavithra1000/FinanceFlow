"use client";

import React from "react";

interface ErrorMessageProps {
  message: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message }) => (
  <p className="text-destructive font-medium">{message}</p>
);

export default ErrorMessage;
