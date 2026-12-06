@echo off
@rem Maven Wrapper bootstrapper for Windows (downloads Maven 3.9.9 if not cached)
setlocal EnableDelayedExpansion

set "WRAPPER_DIR=%~dp0.mvn\wrapper"
set "MAVEN_HOME=%USERPROFILE%\.m2\wrapper\dists\apache-maven-3.9.9-bin\apache-maven-3.9.9"
set "MAVEN_ZIP=%USERPROFILE%\.m2\wrapper\dists\apache-maven-3.9.9-bin.zip"
set "DIST_URL=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip"

if not exist "%MAVEN_HOME%\bin\mvn.cmd" (
    echo Downloading Apache Maven 3.9.9...
    powershell -NoProfile -ExecutionPolicy Bypass -Command "New-Item -ItemType Directory -Force -Path '%USERPROFILE%\.m2\wrapper\dists\apache-maven-3.9.9-bin' | Out-Null; Invoke-WebRequest -Uri '%DIST_URL%' -OutFile '%MAVEN_ZIP%'; Expand-Archive -Path '%MAVEN_ZIP%' -DestinationPath '%USERPROFILE%\.m2\wrapper\dists\apache-maven-3.9.9-bin' -Force"
    if errorlevel 1 (
        echo Failed to download Maven 3.9.9. Please install Maven or check internet connectivity.
        exit /b 1
    )
)

call "%MAVEN_HOME%\bin\mvn.cmd" %*
exit /b %ERRORLEVEL%
