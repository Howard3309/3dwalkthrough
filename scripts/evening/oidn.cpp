// Standalone Intel Open Image Denoise 1.x bridge for Blender builds without OIDN.
// Keep renderer and denoiser runtimes in separate processes.
#include <cstdio>
#include <cstdlib>
#include <vector>
extern "C" {
void* oidnNewDevice(int);
void oidnCommitDevice(void*);
int oidnGetDeviceError(void*,const char**);
void* oidnNewFilter(void*,const char*);
void oidnSetSharedFilterImage(void*,const char*,void*,int,size_t,size_t,size_t,size_t,size_t);
void oidnSetFilter1b(void*,const char*,bool);
void oidnCommitFilter(void*);
void oidnExecuteFilter(void*);
void oidnReleaseFilter(void*);
void oidnReleaseDevice(void*);
}
int main(int argc,char**argv){
 if(argc!=3) return 1;
 const size_t w=atoi(argv[1]),h=atoi(argv[2]);
 void* device=oidnNewDevice(1);
 oidnCommitDevice(device);
 auto check=[&](){const char* msg=nullptr; if(oidnGetDeviceError(device,&msg)){fprintf(stderr,"%s\n",msg);exit(3);}};
 check();
 auto f=oidnNewFilter(device,"RT");
 const char* names[]={"color","albedo","normal","output"};
 std::vector<float> mem[4];
 for(int i=0;i<4;++i){
  mem[i].resize(4*w*h,1.f);
  if(i<3 && fread(mem[i].data(),16,w*h,stdin)!=w*h) return 2;
  oidnSetSharedFilterImage(f,names[i],mem[i].data(),3,w,h,0,16,w*16);
 }
 oidnSetFilter1b(f,"hdr",true);
 oidnCommitFilter(f);check();
 oidnExecuteFilter(f);check();
 oidnReleaseFilter(f);oidnReleaseDevice(device);
 return fwrite(mem[3].data(),16,w*h,stdout)==w*h ? 0:4;
}
