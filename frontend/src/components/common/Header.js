import Spirit from '../../images/yellowSpirit.png';
import NTTData from '../../images/whiteNTTLogo.png';
import bell from '../../images/whiteBell.png';
import user from '../../images/user.jpeg';

const HeaderComponent = () => {

  return (
    <header className="w-full fixed top-0 left-0 z-50 bg-[#000000] flex items-center justify-between px-6 py-4 h-[110px] md:h-[150px] shadow-lg border-b border-border">
      <div className="flex items-center gap-4 md:gap-8">
        <img src={NTTData} alt="NTTData" className="h-8 md:h-12 w-auto" />
        <img src={Spirit} alt="spirit" className="h-8 md:h-16 w-auto" />
      </div>
      <div className="flex items-center gap-4 md:gap-8">
        <div className="relative flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full backdrop-blur-md bg-gradient-to-br from-[#000000cc] via-[#151515cc] to-[#18243Acc] shadow-lg">
          <img src={bell} alt="bell" className="w-6 h-6 md:w-8 md:h-8" />
          <span className="absolute top-4 right-4 w-4 h-4 bg-[#E28B82] rounded-full border-2 border-black"></span>
        </div>
        <span className="text-lg md:text-3xl font-bold text-[#B2B2B2] whitespace-nowrap">Amemiya Shunichi</span>
        <img src={user} alt="user" className="w-12 h-12 md:w-20 md:h-20 rounded-full border-2 border-border object-cover" />
      </div>
    </header>
  );
};

export default HeaderComponent;
