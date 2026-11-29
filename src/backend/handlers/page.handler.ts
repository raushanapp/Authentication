import { Request, Response, NextFunction } from "express";
import { FLASH_MSG_COOKIE } from "../config/constants.js";

export function indexHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const flashMessage = req.cookies[FLASH_MSG_COOKIE] || "";
    res.clearCookie(FLASH_MSG_COOKIE);

    res.render("index.html", {
      flash: flashMessage,
      isAuthenticated: !!req.user,
    });
  } catch (error) {
    next(error);
  }
}

export function signupPageHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    if (req.user) {
      res.redirect("/welcome");
      return;
    }

    const flashMessage = req.cookies[FLASH_MSG_COOKIE] || "";
    res.clearCookie(FLASH_MSG_COOKIE);

    res.render("signup.html", { flash: flashMessage });
  } catch (error) {
    next(error);
  }
}

export function signinPageHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    if (req.user) {
      res.redirect("/welcome");
      return;
    }

    const flashMessage = req.cookies[FLASH_MSG_COOKIE] || "";
    res.clearCookie(FLASH_MSG_COOKIE);

    res.render("signin.html", { flash: flashMessage });
  } catch (error) {
    next(error);
  }
}

export function welcomeHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    if (!req.user) {
      res.redirect("/");
      return;
    }

    const flashMessage = req.cookies[FLASH_MSG_COOKIE] || "";
    res.clearCookie(FLASH_MSG_COOKIE);

    res.render("welcome.html", {
      email: req.user.email,
      flash: flashMessage,
    });
  } catch (error) {
    next(error);
  }
}
