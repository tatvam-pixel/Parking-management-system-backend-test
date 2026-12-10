const Message = ({ message }) => {
  if (!message) return null;
  const isError = message.type === 'error';
  return (
    <p className={`mb-4 rounded-lg px-4 py-3 text-sm ${isError ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
      {message.text}
    </p>
  );
};

export default Message;
