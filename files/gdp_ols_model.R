
library(car)
library(lmtest)

# Read the data
d <- read.csv2("Cross-sectional_data_2z.csv", header=TRUE, row.names=1)
# d <- read.csv("Cross-sectional_data_2z.csv", header=TRUE, row.names=1)
# just remove the # from line 15 and add it to the line 14
attach(d)
options(OutDec=".")
alfa <- 0.05 # Set the confidence level

# Estimate the model using the ordinary lineal least squares (OLS) method
print("OLS estimation results", quote=FALSE)
reg <- lm(y~x1+x2, data=d, x=TRUE, y=TRUE)
wyn <- summary.lm(reg)
print(wyn)

# Regression line on a 2d-plane
library(KernSmooth)
x1v <- seq(min(x1)-0.1*(max(x1)-min(x1)), max(x1)+0.1*(max(x1)-min(x1)), by=0.15*(max(x1)-min(x1)))
x2v <- seq(min(x2)-0.1*(max(x2)-min(x2)), max(x2)+0.1*(max(x2)-min(x2)), by=0.15*(max(x2)-min(x2)))
f <- function(x1v, x2v) {wyn$coefficients[1,1]+wyn$coefficients[2,1]*x1v+wyn$coefficients[3,1]*x2v}
yv <- outer(x1v, x2v, f)
res <- persp(x=x1v, y=x2v, z=yv, theta=15, phi=25, xlab="x1", ylab="x2", zlab="y", ticktype="detailed", cex.axis=0.5)
# Empirical data
points(trans3d(x1, x2, y, res), col="red", lwd=2, pch=20)
# Lines that are connecting theoretical, predicted and empirical values
segments(trans3d(x1,x2,y,res)$x,trans3d(x1,x2,y,res)$y,trans3d(x1,x2,predict.lm(reg),res)$x,trans3d(x1,x2,predict.lm(reg),res)$y)

# Use the confint function to estimate the confidence intervals for model parameters
print("Confidence intervals for model parameters", quote=FALSE)
uf <- confint(reg, level=1-alfa)
print(uf)

#  Use Shapiro-Wilk's normality test to test the normality of errors (residuals)
print("Shapiro-Wilk's test results", quote=FALSE)
sw <- shapiro.test(reg$residuals)
print(sw)

# Use the Variance Inflation Function (VIF) to find out if there is a coolinearity problem
print("VIF results", quote=FALSE)
VIF <- vif(reg)
print(VIF)

# Use the Goldfeld-Quandt test to check if there is heteroscedasticity problem
print("Results of the Goldfeld-Quandt test", quote=FALSE)
gq <- gqtest(reg, point=0.5, fraction=0.2)
print(gq)

# Use Durbin-Watson's and Breusch-Godfrey's tests to find out if there is an autocorrelation
set.seed(123)           # Random generator number is fixed
print("Results of Durbin-Watson's and Breusch-Godfrey's autocorrelation tests", quote=FALSE)
DW <- durbinWatsonTest(reg, alternative=c("positive"))
DW1 <- durbinWatsonTest(reg, alternative=c("negative"))
if(DW$r < 0) DW <- DW1
print(DW)

BG <- bgtest(reg, order=1, type=c("Chisq"))
print(BG)

# Use the function rstudent from stats package to find outliers
print("Outliers", quote=FALSE)
s <- rstudent(reg)
z_nt <- as.matrix(s)
sk <- qt(1-alfa/2, nrow(reg$x)-ncol(reg$x)-2)
w_nt <- (abs(z_nt[,1])> sk)
wyn_nt <- as.matrix(w_nt)
wyn_nt_k <- data.frame(z_nt, wyn_nt)
print(wyn_nt_k)
plot(z_nt, xlab="observation's no", ylab="studentized residuals", ylim=c((min(z_nt)-sk),(max(z_nt)+sk)))
abline(h=c(sk,-sk),lty=2)
identify(1:nrow(z_nt), z_nt, row.names(z_nt))

# Use the function hatvalues from stats package to find out which observations are significant and which are not 
print("Identification of the significant observations", quote=FALSE)
h <- hatvalues(reg)
z_wp <- as.matrix(h)
hk <- 2*ncol(reg$x)/nrow(reg$x)
w_wp <- (z_wp[,1]> hk)
wyn_wp <- as.matrix(w_wp)
wyn_wp_k <- data.frame(z_wp, wyn_wp)
print(wyn_wp_k)
plot(h, xlab="observation's no.", ylab="hat values", ylim=c(min(h),(max(h)+hk)))
abline(h=hk,lty=2)
identify(1:nrow(reg$x), z_wp, row.names(z_wp))
detach(d)