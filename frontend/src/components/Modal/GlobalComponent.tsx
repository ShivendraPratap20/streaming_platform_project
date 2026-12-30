import type { ModalStateProps } from '../../utils/interfaces';
import LoginSignUpModal from './LoginSignUpModal';
import UploadModal from './UploadModal';
import PlaylistModal from './PlaylistModal';
import UpdateModal from './UpdateModal';
import MediaDetailsModal from './MediaDetailsModal';
import UploadingDetailsModal from './UploadingDetailsModal';

const GlobalModal = ({ modalState, onClose, modalData }: { modalState: ModalStateProps | null; onClose: () => void, modalData: any }) => {


    switch (modalState?.modalName) {
        case 'login':
            return <LoginSignUpModal isOpen={true} onClose={onClose} />;
        case 'upload':
            return <UploadModal isOpen={true} onClose={onClose}/>
        case 'playlist':
            return <PlaylistModal isOpen={true} onClose={onClose} data={modalData}/>
        case 'update':
            return <UpdateModal isOpen={true} onClose={onClose} data={modalData}/>
        case 'mediaDetails':
            return <MediaDetailsModal isOpen={true} onClose={onClose} media={modalData}/>
        case 'uploadingDetailsModal':
            return <UploadingDetailsModal isOpen={true} onClose={onClose} items={modalData}/>
        default:
            return null;
    }
};

export default GlobalModal;