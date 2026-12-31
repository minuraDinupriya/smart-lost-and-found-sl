import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import HandoverBanner from '../components/HandoverBanner';
import PageNavigation from '../../../components/common/PageNavigation';
import ChatHeader from '../components/ChatHeader';
import MessageComposer from '../components/MessageComposer';
import MessageFeed from '../components/MessageFeed';
import OwnershipBanner from '../components/OwnershipBanner';
import OwnershipDialog from '../components/OwnershipDialog';
import { useConversation } from '../hooks/useConversation';

export default function ChatPage() {
  const { itemId, otherUserId } = useParams<{ itemId: string; otherUserId: string }>();
  const { user, loading: authLoading } = useAuth();
  const userId = user?._id;
  const route = useLocation();
  const [verificationOpen, setVerificationOpen] = useState(false);
  const { item, messages, receiverName, loadError, loading, retryLoad, refreshConversation } =
    useConversation(itemId, otherUserId, userId);

  if (authLoading)
    return (
      <p role="status" className="ui-muted p-10 text-center">
        Loading your account…
      </p>
    );
  if (!user)
    return (
      <section className="ui-panel mx-auto max-w-lg p-8">
        <h1 className="text-xl font-bold">Sign in to continue this conversation</h1>
        <Link to="/login" state={{ from: route.pathname }} className="ui-primary mt-4">
          Sign in
        </Link>
      </section>
    );
  if (loadError)
    return (
      <section role="alert" className="ui-panel mx-auto max-w-lg p-8">
        <h1 className="text-xl font-bold">This conversation could not be loaded</h1>
        <p className="ui-muted my-3">
          Check your connection and that this conversation is available to your account.
        </p>
        <button className="ui-primary" onClick={retryLoad}>
          Try again
        </button>
      </section>
    );
  if (loading || !item || !itemId || !otherUserId || !userId)
    return (
      <p role="status" className="ui-muted p-10 text-center">
        Loading conversation…
      </p>
    );

  return (
    <>
      <PageNavigation />
      <div className="max-w-4xl mx-auto bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col min-h-[36rem] h-[calc(100dvh-10rem)]">
        <ChatHeader itemId={itemId} receiverName={receiverName} />
        <OwnershipBanner item={item} userId={userId} onVerify={() => setVerificationOpen(true)} />
        <HandoverBanner itemId={itemId} otherUserId={otherUserId} />
        <MessageFeed messages={messages} userId={userId} />
        <MessageComposer itemId={itemId} receiverId={otherUserId} />
        <OwnershipDialog
          itemId={itemId}
          proofs={item.ownershipProofs ?? []}
          open={verificationOpen}
          onClose={() => setVerificationOpen(false)}
          onVerified={refreshConversation}
        />
      </div>
    </>
  );
}
