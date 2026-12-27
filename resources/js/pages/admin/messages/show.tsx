import MessagesIndex, {type MessagesIndexProps} from '@/pages/admin/messages/index';
import type {MessageDetail} from '@/components/admin/message-drawer';

export default function MessageShow(props: Omit<MessagesIndexProps, 'detail'> & {message: MessageDetail}) {
    const {message, ...inbox} = props;

    return <MessagesIndex {...inbox} detail={message}/>;
}
