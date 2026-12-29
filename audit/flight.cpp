// Independent Cartesian RK4. Feed SI launch vectors, one per line.
// Uses no state, intersection logic or drag code from the JS solver.
#include <algorithm>
#include <cmath>
#include <iomanip>
#include <iostream>

struct State {
    double x,y,z,u,v,w;
    State plus(State b,double h) const {
        return {x+h*b.x,y+h*b.y,z+h*b.z,u+h*b.u,v+h*b.v,w+h*b.w};
    }
};

State slope(State s,double diameter) {
    constexpr double fluid=1.204, water=998.2, nu=1.506e-5;
    double speed=std::sqrt(s.u*s.u+s.v*s.v+s.w*s.w);
    double re=speed*diameter/nu;
    double cd=re<1000?24.0*(1+0.15*std::pow(re,0.687))/std::max(1e-24,re):0.44;
    double rate=3*fluid*cd*speed/(4*water*diameter);
    return {s.u,s.v,s.w,-rate*s.u,-rate*s.v,-rate*s.w-9.80665*(1-fluid/water)};
}

State advance(State a,double d,double h){
    State k1=slope(a,d),k2=slope(a.plus(k1,h/2),d);
    State k3=slope(a.plus(k2,h/2),d),k4=slope(a.plus(k3,h),d);
    return a.plus(k1,h/6).plus(k2,h/3).plus(k3,h/3).plus(k4,h/6);
}

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);
    std::cout<<std::setprecision(15);
    State s{};
    double d;
    while(std::cin>>s.x>>s.y>>s.z>>s.u>>s.v>>s.w>>d) {
        constexpr double step=.001;
        bool done=false;
        for(int i=0;i<1600 && !done;++i){
            State end=advance(s,d,step);
            for(int card=0;card<2;++card){
                double x=card?.385:.115,centre=card?.120:0;
                if(s.x>=x||end.x<x)continue;
                double lo=0,hi=step;
                for(int n=0;n<28;++n){
                    double mid=(lo+hi)/2;
                    if(advance(s,d,mid).x>x)hi=mid;
                    else lo=mid;
                }
                State q=advance(s,d,hi);
                if(std::abs(q.y-centre)<=.05&&q.z>=.1&&q.z<=.46){
                    std::cout<<card<<' '<<1000*q.z-100<<' '<<(i*step+hi)*1000<<'\n';
                    done=true;break;
                }
                if(card==1){std::cout<<"-1 0 0\n";done=true;break;}
            }
            if(!done&&end.z<=0){std::cout<<"-1 0 0\n";done=true;}
            s=end;
        }
        if(!done)return 2;
    }
}
