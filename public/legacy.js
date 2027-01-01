const routes={
 home:'/',services:'/services/',about:'/about/',process:'/process/',reviews:'/reviews/',
 write:'/reviews/#write',ask:'/contact/#ask','ask-person':'/contact/#ask-person',
 privacy:'/privacy/',terms:'/terms/',refunds:'/refunds/',cookies:'/cookies/',
 register:'/register/',login:'/login/',desk:'/desk/',case:'/desk/','owner-setup':'/owner-setup/'
};
const destination=routes[location.hash.slice(1)];
if(destination)location.replace('/uk'+destination);
